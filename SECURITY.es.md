# Seguridad

[English](SECURITY.md) · **Español**

Reporta los problemas de seguridad en privado con los [avisos de seguridad de GitHub](https://github.com/hvilleg-dev/ai-commit-craft/security/advisories/new), no en issues públicos. Incluye lo que ejecutaste, tu sistema operativo y tu versión de Node.js.

ai-commit-craft solo ejecuta `git status` en la carpeta actual, sin pasar por la terminal, y muestra sugerencias. Nunca hace commits, nunca lee el contenido de los archivos, no hace llamadas de red y no tiene dependencias.
