# 03 - Instalación del Frontend (Next.js + TypeScript + Tailwind CSS + Zod + Lucide)
# Ejecutar desde la raíz del proyecto: "Innovalink semestral"

# 1. Crear proyecto Next.js con App Router, TypeScript, Tailwind CSS y ESLint usando pnpm
npx --yes create-next-app@latest "app\frontend" --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --yes

# 2. Instalar librerías de validación (zod) e iconografía (lucide-react)
Push-Location "app\frontend"
pnpm add lucide-react zod
Pop-Location

# Para iniciar el servidor de desarrollo manualmente:
# cd app\frontend
# pnpm run dev
