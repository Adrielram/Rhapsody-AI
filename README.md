# Piano Coach

Tu profesor de piano personal con IA integrada.

## 🚀 Inicio Rápido

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar API Key de Gemini

Copia el archivo de ejemplo y edítalo con tu API key:

```bash
cp .env.example .env
```

Edita `.env` y agrega tu API key de Gemini (obtén una gratis en https://aistudio.google.com/):

```
GEMINI_API_KEY=tu_api_key_aqui
```

### 3. Iniciar la aplicación

En una terminal, inicia el servidor backend:

```bash
npm run server
```

En otra terminal, inicia el frontend:

```bash
npm run dev
```

### 4. Abrir la aplicación

Abre Chrome o Edge y ve a: http://localhost:5173

## 🎹 Uso

1. **Conectar tu piano MIDI**: Haz clic en "Conectar MIDI" y asegúrate de que tu piano esté conectado por USB
2. **Activar audio**: Haz clic en "Activar Audio" (necesario para escuchar los sonidos)
3. **Hablar con el coach**: Escribe en el chat para aprender teoría musical

### Ejemplos de comandos:

- "Enséñame la escala de Do mayor"
- "¿Qué es un acorde de séptima?"
- "Quiero practicar la escala de Sol mayor"
- "Muéstrame el acorde de La menor"

## 🛠️ Tecnologías

- **Frontend**: React + Vite + TypeScript
- **Audio**: Tone.js
- **MIDI**: Web MIDI API
- **Agente IA**: LangGraph.js + Gemini API
- **Backend**: Express.js

## 📁 Estructura

```
├── src/                 # Código frontend
│   ├── components/      # Componentes React
│   ├── hooks/           # Hooks personalizados
│   ├── services/        # Servicios
│   ├── utils/           # Utilidades
│   └── styles/          # Estilos CSS
├── server/              # Backend
│   ├── routes/          # Rutas API
│   └── services/        # Agente LangGraph
└── public/              # Archivos estáticos
```

## ⚠️ Requisitos

- Node.js 18+
- Chrome o Edge (para Web MIDI)
- Piano/teclado MIDI USB
