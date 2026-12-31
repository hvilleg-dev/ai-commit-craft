# Contribuir a ai-commit-craft

[English](CONTRIBUTING.md) · **Español**

Gracias por ayudar. Los pull requests pequeños y enfocados son los más fáciles de revisar.

```bash
git clone https://github.com/hvilleg-dev/ai-commit-craft.git
cd ai-commit-craft
npm test
node bin/ai-commit-craft.js
```

No hay nada que instalar. Necesitas Node.js 20 o superior y git.

1. Crea una rama: `git checkout -b feat/nueva-regla`.
2. Agrega una prueba en `tests/suggest.test.js` con los archivos y el mensaje que esperas.
3. Ejecuta `npm test`.
4. Usa [Conventional Commits](https://www.conventionalcommits.org/es/) (esta herramienta te ayuda).
5. Abre el pull request contra `master`. CI corre en Linux, Windows y macOS con Node.js 20, 22 y 24.

Por favor, mantén el proyecto sin dependencias.
