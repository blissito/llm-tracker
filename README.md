# 🔍 LLM Tracker

**Un servidor de observabilidad ultrarrápido para rastrear y analizar tus llamadas a modelos de lenguaje (LLMs).**

> Creado por [Héctor Bliss](https://fixtergeek.com) · ¿Necesitas agentes IA verdaderamente inteligentes? Visita [formmy.com](https://formmy.com)

---

## 🎯 ¿Qué es LLM Tracker?

LLM Tracker es una herramienta open source que te permite **observar, rastrear y analizar** todas las interacciones con modelos de lenguaje en tus aplicaciones. Piensa en él como tu "debugger" personal para aplicaciones de IA.

### ¿Por qué lo necesitas?

Cuando construyes aplicaciones con LLMs, necesitas responder preguntas como:
- ¿Cuántos tokens estoy consumiendo?
- ¿Cuánto tiempo tarda cada llamada?
- ¿Qué inputs generan qué outputs?
- ¿Dónde están los cuellos de botella?

**LLM Tracker te da todas esas respuestas.**

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                      Tu Aplicación                          │
│                    (Python, Node, etc.)                     │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP API
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                     LLM Tracker                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Fastify   │──│   Routes    │──│   SQLite (WAL)      │ │
│  │   Server    │  │ /api/traces │  │   Base de datos     │ │
│  │             │  │ /api/spans  │  │   ultrarrápida      │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Conceptos clave

| Concepto | Descripción |
|----------|-------------|
| **Trace** | Una ejecución completa de tu aplicación (ej: una conversación con un chatbot) |
| **Span** | Una operación individual dentro de un trace (ej: una llamada a GPT-4) |
| **Tipos de Span** | `llm`, `tool`, `retrieval`, `custom` |

---

## 🚀 Inicio Rápido

### Requisitos
- [Bun](https://bun.sh) v1.0+

### Instalación

```bash
# Clona el repositorio
git clone https://github.com/YOUR_USERNAME/llm-tracker.git
cd llm-tracker

# Instala dependencias
bun install

# Inicia el servidor
bun run dev
```

El servidor estará disponible en `http://localhost:3000`

---

## 📡 API Reference

### Traces

#### Crear un Trace
```bash
POST /api/traces
```

```json
{
  "name": "chat-conversation",
  "input": { "user_message": "Hola, ¿cómo estás?" },
  "metadata": { "user_id": "123", "session": "abc" }
}
```

#### Listar Traces (paginado)
```bash
GET /api/traces?page=1&limit=20
```

#### Obtener un Trace con sus Spans
```bash
GET /api/traces/:id
```

#### Actualizar un Trace
```bash
PATCH /api/traces/:id
```

### Spans

#### Crear un Span
```bash
POST /api/spans
```

```json
{
  "trace_id": "uuid-del-trace",
  "name": "gpt-4-call",
  "type": "llm",
  "input": { "prompt": "..." },
  "model": "gpt-4"
}
```

#### Actualizar un Span (cuando termina)
```bash
PATCH /api/spans/:id
```

```json
{
  "output": { "response": "..." },
  "status": "success",
  "tokens_input": 150,
  "tokens_output": 89,
  "latency_ms": 1250
}
```

---

## 💡 Ejemplo de Uso

```typescript
// 1. Inicia un trace cuando comienza una conversación
const trace = await fetch('http://localhost:3000/api/traces', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'customer-support-chat',
    input: { question: '¿Cuál es el precio?' }
  })
}).then(r => r.json());

// 2. Crea un span antes de llamar al LLM
const span = await fetch('http://localhost:3000/api/spans', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    trace_id: trace.id,
    name: 'openai-completion',
    type: 'llm',
    model: 'gpt-4',
    input: { messages: [...] }
  })
}).then(r => r.json());

// 3. Llama a tu LLM...
const llmResponse = await openai.chat.completions.create({...});

// 4. Actualiza el span con los resultados
await fetch(`http://localhost:3000/api/spans/${span.id}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    output: llmResponse,
    status: 'success',
    tokens_input: llmResponse.usage.prompt_tokens,
    tokens_output: llmResponse.usage.completion_tokens,
    latency_ms: 1523
  })
});
```

---

## 🛠️ Stack Tecnológico

| Tecnología | Propósito |
|------------|-----------|
| **[Bun](https://bun.sh)** | Runtime ultrarrápido de JavaScript |
| **[Fastify](https://fastify.dev)** | Framework web de alto rendimiento |
| **SQLite + WAL** | Base de datos embebida, sin configuración |
| **TypeScript** | Tipado estático para menos bugs |

---

## 📁 Estructura del Proyecto

```
llm-tracker/
├── src/
│   ├── index.ts          # Punto de entrada del servidor
│   ├── db.ts             # Configuración de SQLite y queries
│   ├── types.ts          # Definiciones de TypeScript
│   └── routes/
│       ├── traces.ts     # Endpoints de traces
│       └── spans.ts      # Endpoints de spans
├── public/               # Archivos estáticos
├── package.json
└── tsconfig.json
```

---

## 🤝 Contribuir

¿Quieres mejorar LLM Tracker? ¡Las contribuciones son bienvenidas!

1. Haz fork del repositorio
2. Crea tu branch (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcionalidad'`)
4. Push al branch (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📜 Licencia

MIT © [Héctor Bliss](https://fixtergeek.com)

---

<div align="center">

**¿Te fue útil?** Dale una ⭐ al repo

---

Creado con 💜 por [fixtergeek.com](https://fixtergeek.com)

¿Necesitas **agentes IA verdaderamente inteligentes** para tu negocio?

👉 [formmy.com](https://formmy.com)

</div>
