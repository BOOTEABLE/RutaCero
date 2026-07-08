import os
import re
import csv
import time
from datetime import datetime

import requests
from dotenv import load_dotenv

from prompts import (
    PROMPT_CORTO,
    PROMPT_CON_REGLAS,
    TEST_QUESTIONS,
    OPENROUTER_FREE_MODELS,
    GEMINI_MODEL,
    GEMINI_MODEL_FALLBACK,
)

# Cuantas veces reintentar automaticamente si un modelo da 429 (rate limit)
MAX_REINTENTOS = 2

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
GEMINI_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "{modelo}:generateContent?key={api_key}"
)

# Regex simple para validar el formato Lugar*Actividad*Tiempo*Precio
FORMATO_REGEX = re.compile(r".+\*.+\*.+\*.+")


def llamar_openrouter(modelo: str, system_prompt: str, pregunta: str, intento: int = 0) -> dict:
    """Llama a un modelo gratuito via OpenRouter. Reintenta si hay 429."""
    inicio = time.time()
    try:
        resp = requests.post(
            OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": modelo,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": pregunta},
                ],
                "temperature": 0.3,
                "max_tokens": 500,
                # Venice ha estado sobrecargado y devolviendo 429 seguido;
                # lo excluimos para que OpenRouter use otro proveedor del
                # mismo modelo gratuito.
                "provider": {"ignore": ["Venice"]},
            },
            timeout=30,
        )
        latencia = round(time.time() - inicio, 2)
        data = resp.json()

        if resp.status_code == 429 and intento < MAX_REINTENTOS:
            # Rate limit temporal del proveedor gratuito: esperar y reintentar
            espera = 8 * (intento + 1)
            print(f"   (429 en {modelo}, esperando {espera}s y reintentando...)")
            time.sleep(espera)
            return llamar_openrouter(modelo, system_prompt, pregunta, intento + 1)

        if resp.status_code != 200:
            return {
                "respuesta": f"ERROR {resp.status_code}: {data}",
                "latencia": latencia,
                "tokens": None,
                "formato_ok": False,
            }

        texto = data["choices"][0]["message"].get("content")
        if not texto:
            # Modelos "razonadores" (ej. gpt-oss-20b) a veces gastan todo
            # el budget de tokens pensando y dejan el content vacio.
            razonamiento = data["choices"][0]["message"].get("reasoning", "")
            return {
                "respuesta": f"ERROR: respuesta vacia (posible limite de tokens "
                             f"agotado en razonamiento interno). reasoning[:200]="
                             f"{razonamiento[:200]!r}",
                "latencia": latencia,
                "tokens": data.get("usage", {}).get("total_tokens"),
                "formato_ok": False,
            }
        texto = texto.strip()
        tokens = data.get("usage", {}).get("total_tokens")

        return {
            "respuesta": texto,
            "latencia": latencia,
            "tokens": tokens,
            "formato_ok": bool(FORMATO_REGEX.search(texto)),
        }
    except Exception as e:
        return {
            "respuesta": f"ERROR: {e}",
            "latencia": round(time.time() - inicio, 2),
            "tokens": None,
            "formato_ok": False,
        }


def llamar_gemini(system_prompt: str, pregunta: str, modelo: str = GEMINI_MODEL, intento: int = 0) -> dict:
    """Llama a Gemini directo (capa gratuita de Google AI Studio).

    Notas de los fixes aplicados tras el primer benchmark:
    - thinkingConfig.thinkingBudget=0: Gemini 2.5 gasta tokens "pensando"
      antes de responder; si no se desactiva, con maxOutputTokens bajo la
      respuesta visible se corta a la mitad (esto paso en la corrida
      anterior: "Centro Historico*Caminar por las" quedo incompleto).
    - maxOutputTokens subido a 300 como margen extra de seguridad.
    - Si da 429 (cuota agotada), reintenta con Flash-Lite, que tiene mas
      margen en la capa gratuita.
    """
    inicio = time.time()
    try:
        url = GEMINI_URL.format(api_key=GEMINI_API_KEY, modelo=modelo)
        resp = requests.post(
            url,
            json={
                "system_instruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"parts": [{"text": pregunta}]}],
                "generationConfig": {
                    "temperature": 0.3,
                    "maxOutputTokens": 300,
                    "thinkingConfig": {"thinkingBudget": 0},
                },
            },
            timeout=30,
        )
        latencia = round(time.time() - inicio, 2)
        data = resp.json()

        if resp.status_code == 429 and intento < MAX_REINTENTOS:
            siguiente_modelo = GEMINI_MODEL_FALLBACK if modelo == GEMINI_MODEL else modelo
            espera = 15
            print(f"   (429 en {modelo}, esperando {espera}s y probando {siguiente_modelo}...)")
            time.sleep(espera)
            return llamar_gemini(system_prompt, pregunta, siguiente_modelo, intento + 1)

        if resp.status_code != 200:
            return {
                "respuesta": f"ERROR {resp.status_code}: {data}",
                "latencia": latencia,
                "tokens": None,
                "formato_ok": False,
            }

        texto = data["candidates"][0]["content"]["parts"][0]["text"].strip()
        tokens = data.get("usageMetadata", {}).get("totalTokenCount")

        return {
            "respuesta": texto,
            "latencia": latencia,
            "tokens": tokens,
            "formato_ok": bool(FORMATO_REGEX.search(texto)),
        }
    except Exception as e:
        return {
            "respuesta": f"ERROR: {e}",
            "latencia": round(time.time() - inicio, 2),
            "tokens": None,
            "formato_ok": False,
        }


def correr_benchmark():
    prompts_a_probar = {
        "corto": PROMPT_CORTO,
        "con_reglas": PROMPT_CON_REGLAS,
    }

    filas = []

    for nombre_prompt, system_prompt in prompts_a_probar.items():
        for pregunta in TEST_QUESTIONS:

            # --- Modelos gratuitos via OpenRouter ---
            for modelo in OPENROUTER_FREE_MODELS:
                print(f"-> OpenRouter | {modelo} | prompt={nombre_prompt} | {pregunta[:30]}...")
                r = llamar_openrouter(modelo, system_prompt, pregunta)
                filas.append({
                    "proveedor": "openrouter",
                    "modelo": modelo,
                    "prompt_usado": nombre_prompt,
                    "pregunta": pregunta,
                    **r,
                })
                time.sleep(3)  # capa free de OpenRouter: ~20 req/min combinadas

            # --- Gemini directo ---
            if GEMINI_API_KEY:
                print(f"-> Gemini directo | prompt={nombre_prompt} | {pregunta[:30]}...")
                r = llamar_gemini(system_prompt, pregunta)
                filas.append({
                    "proveedor": "google_directo",
                    "modelo": GEMINI_MODEL,
                    "prompt_usado": nombre_prompt,
                    "pregunta": pregunta,
                    **r,
                })
                time.sleep(13)  # Gemini 2.5 Flash free: ~5 req/min ahora

    guardar_csv(filas)
    imprimir_resumen(filas)


def guardar_csv(filas):
    nombre_archivo = f"resultados_{datetime.now().strftime('%Y%m%d_%H%M')}.csv"
    with open(nombre_archivo, "w", newline="", encoding="utf-8") as f:
        campos = ["proveedor", "modelo", "prompt_usado", "pregunta",
                  "respuesta", "latencia", "tokens", "formato_ok"]
        writer = csv.DictWriter(f, fieldnames=campos)
        writer.writeheader()
        writer.writerows(filas)
    print(f"\nResultados guardados en: {nombre_archivo}")


def imprimir_resumen(filas):
    print("\n===== RESUMEN POR MODELO =====")
    modelos = sorted(set(f["modelo"] for f in filas))
    for modelo in modelos:
        subset = [f for f in filas if f["modelo"] == modelo]
        latencia_prom = sum(f["latencia"] for f in subset) / len(subset)
        formato_ok_pct = 100 * sum(f["formato_ok"] for f in subset) / len(subset)
        errores = sum(1 for f in subset if f["respuesta"].startswith("ERROR"))
        print(f"{modelo:45s} | latencia_prom={latencia_prom:.2f}s | "
              f"formato_ok={formato_ok_pct:.0f}% | errores={errores}")


if __name__ == "__main__":
    if not OPENROUTER_API_KEY and not GEMINI_API_KEY:
        print("Falta configurar .env.")
    else:
        correr_benchmark()