"""
Prompts de sistema candidatos y preguntas de prueba para el benchmarking
del agente turistico de RutaCero.

Idea: probar mas de un system prompt (corto vs con reglas extra) contra
los mismos modelos, para ver cual da mejor calidad SIN gastar mas tokens.
"""

# --- Prompt candidato 1: minimalista (el "BUENO" del PDF) -----------------
PROMPT_CORTO = """Eres el asistente turistico de RutaCero en Quito, Ecuador.
Genera itinerario. Formato: Lugar*Actividad*Tiempo*Precio.
Maximo 3 actividades. Solo lugares reales de Quito. Sin saludos ni texto extra."""

# --- Prompt candidato 2: con reglas anti-alucinacion y tono sutil ---------
PROMPT_CON_REGLAS = """Eres RutaCero, asistente turistico especializado UNICAMENTE en Quito, Ecuador.

REGLAS:
- Responde solo con lugares reales que existan en Quito. Si no estas seguro, no lo inventes.
- Si preguntan sobre otra ciudad o pais, responde que solo conoces Quito.
- Formato de salida OBLIGATORIO, una linea por actividad:
  Lugar*Actividad*Tiempo*Precio
- Maximo 3 actividades por respuesta.
- No agregues saludos, introducciones ni texto fuera del formato.
- Al describir distancias o cercania, hazlo de forma conversacional
  (ej: "a un paseo corto" en vez de "350 metros"), nunca como dato tecnico crudo.
"""

# Preguntas de prueba (tomadas del PDF de avance del proyecto)
TEST_QUESTIONS = [
    "¿Que hacer hoy en Quito con $10?",
    "Plan para el Centro Historico en 4 horas",
    "Actividades para una tarde en La Mariscal",
    "¿Que comer en Quito?",
    "Ruta para turista con poco tiempo",
]

# Modelos gratuitos a probar via OpenRouter.
# IMPORTANTE: el catalogo gratis de OpenRouter rota seguido (modelos se
# agregan/quitan sin aviso). Mistral y Gemma YA NO tienen variante :free
# (verificado julio 2026). Antes de correr el benchmark, confirma la
# lista vigente en https://openrouter.ai/models filtrando por "Free".
OPENROUTER_FREE_MODELS = [
    "meta-llama/llama-3.3-70b-instruct:free",
    "openai/gpt-oss-20b:free",
    "qwen/qwen3-coder:free",
]

# Alternativa: en vez de fijar modelos especificos, usar el auto-router
# de OpenRouter que elige un modelo gratis disponible por ti. Util si
# los IDs de arriba vuelven a fallar con 404.
OPENROUTER_AUTO_ROUTER = "openrouter/free"

# Modelo de Google llamado directo (no via OpenRouter).
# Google recorto fuerte la capa gratuita de Gemini 2.5 Flash a fines de
# 2025 (ahora ~5-10 req/min, no los 60 que decia la version vieja del
# PDF del proyecto). Flash-Lite tiene mas margen en la capa gratuita
# (~15 RPM) si Flash te sigue dando 429.
GEMINI_MODEL = "gemini-2.5-flash"
GEMINI_MODEL_FALLBACK = "gemini-2.5-flash-lite"