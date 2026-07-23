# Three.js — Parte 1/5: Fundamentos e Setup do Projeto

> Anotações baseadas no projeto `threejs` (arquivo principal: `src/js/scripts.js`).
> Série completa: 1) Fundamentos e Setup · 2) Geometrias, Materiais e Texturas · 3) Iluminação, Sombras e Névoa · 4) Animação, Interatividade e GUI · 5) Shaders, Modelos 3D e Bundler

---

## O que é o Three.js

Three.js é uma biblioteca JavaScript que facilita o uso de **WebGL**, a API do navegador para renderizar gráficos 3D usando a GPU. Em vez de escrever WebGL puro (muito verboso), o Three.js oferece abstrações prontas: cenas, câmeras, luzes, materiais, geometrias, etc.

- Documentação oficial: https://threejs.org/docs/
- Manual (conceitos): https://threejs.org/manual/#en/fundamentals
- WebGL (MDN): https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API

---

## Sistema de coordenadas 3D

Um espaço 3D é composto por 3 eixos:

| Eixo | Direção | Analogia |
|---|---|---|
| `x` | horizontal | esquerda/direita |
| `y` | vertical | altura (para cima/baixo) |
| `z` | profundidade | para dentro/fora da tela |

O ponto `(0, 0, 0)` é a **origem**, onde os 3 eixos se encontram.

```js
// Podemos setar os eixos um a um:
camera.position.z = 5;
camera.position.y = 2;
camera.position.x = 2;

// Ou os 3 de uma vez:
camera.position.set(-10, 30, 30);
```

---

## O trio fundamental: Scene, Camera, Renderer

Toda aplicação Three.js precisa de 3 peças básicas:

1. **Scene** (`THREE.Scene`) — o "cenário" onde os objetos 3D existem.
2. **Camera** — de onde a cena é observada (simula a perspectiva humana).
3. **Renderer** (`THREE.WebGLRenderer`) — desenha (renderiza) a cena usando WebGL.

```js
import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer(); // usa WebGL para renderizar
renderer.setSize(window.innerWidth, window.innerHeight); // tamanho = tela inteira
renderer.shadowMap.enabled = true; // habilita mapa de sombras

document.body.appendChild(renderer.domElement); // insere o <canvas> no HTML

const scene = new THREE.Scene();
```

Docs:
- `Scene`: https://threejs.org/docs/#api/en/scenes/Scene
- `WebGLRenderer`: https://threejs.org/docs/#api/en/renderers/WebGLRenderer

---

## Tipos de câmera

| Tipo | Uso | Característica |
|---|---|---|
| `PerspectiveCamera` | jogos/cenas 3D realistas | objetos distantes parecem menores (como olho humano) |
| `OrthographicCamera` | jogos 2D, CAD, isométrico | sem perspectiva, tamanhos não mudam com distância |

```js
const camera = new THREE.PerspectiveCamera(
    45,                                     // fov: campo de visão (graus)
    window.innerWidth / window.innerHeight, // aspect: proporção da tela
    0.1,                                    // near: distância mínima renderizada
    1000                                    // far: distância máxima renderizada
);
```

- **fov** (field of view): ângulo de visão da câmera. Maior fov = enxerga mais área (mas distorce mais).
- **aspect**: proporção largura/altura da tela.
- **near**: objetos mais próximos que isso não são renderizados.
- **far**: objetos mais distantes que isso não são renderizados.

Docs: https://threejs.org/docs/#api/en/cameras/PerspectiveCamera

---

## Controles de câmera (OrbitControls)

Permite orbitar, dar zoom e mover a câmera com o mouse.

```js
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const controls = new OrbitControls(camera, renderer.domElement);
controls.update(); // necessário sempre que a posição da câmera mudar manualmente
```

Docs: https://threejs.org/docs/#examples/en/controls/OrbitControls

---

## Helpers de depuração visual

Helpers são objetos visuais que ajudam a entender a cena (não aparecem no produto final, só durante o desenvolvimento).

```js
const axesHelper = new THREE.AxesHelper(5); // mostra os eixos x (vermelho), y (verde), z (azul)
scene.add(axesHelper);

const gridHelper = new THREE.GridHelper(30); // grade de referência no plano
scene.add(gridHelper);
```

---

## Responsividade (resize da janela)

Sempre que a janela muda de tamanho, é preciso atualizar câmera e renderer:

```js
window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix(); // obrigatório após mudar aspect
    renderer.setSize(window.innerWidth, window.innerHeight);
});
```

---

## Setup do projeto (bundler Parcel)

Este projeto usa **Parcel** como bundler (empacotador), porque o navegador sozinho não resolve `import` de pacotes do `node_modules` (como `three`, `dat.gui`).

Estrutura de pastas:
```
package.json
src/
  index.html
  img/        -> imagens (texturas)
  assets/     -> modelos 3D (.glb/.gltf)
  js/
    scripts.js
  styles/
    style.css
```

Rodar o projeto:
```powershell
parcel ./src/index.html
```
Isso sobe um servidor local (ex.: `http://localhost:1234`) com hot-reload.

### Carregando assets (imagens, modelos) com o bundler

Para que o Parcel encontre e empacote arquivos estáticos referenciados dentro do JS, usa-se `new URL(caminho, import.meta.url).href`:

```js
const nebula = new URL('../img/nebula.jpg', import.meta.url).href;
const stars = new URL('../img/stars.jpg', import.meta.url).href;
const monkeyUrl = new URL('../assets/monkey.glb', import.meta.url).href;
```

> ⚠️ **Erro comum**: usar um caminho ou extensão errada (ex.: apontar para `monkey.jpg` quando o arquivo é `monkey.glb`, ou `models/monkey/monkey.gltf` quando na verdade está em `assets/monkey.glb`) gera erro do tipo:
> `@parcel/resolver-default: Cannot load file '...' — Did you mean '...'?`
> O Parcel geralmente **sugere o caminho certo** na própria mensagem de erro — sempre ler essa sugestão primeiro.

Mais detalhes sobre problemas de bundler estão na Parte 5.

---

## Resumo rápido desta parte

- [x] Scene, Camera, Renderer = trio básico de toda cena 3D.
- [x] PerspectiveCamera para 3D realista; OrthographicCamera para 2D/sem distorção.
- [x] OrbitControls para navegar a cena com o mouse.
- [x] AxesHelper/GridHelper para depuração visual.
- [x] Sempre atualizar câmera e renderer no evento `resize`.
- [x] Usar `new URL(caminho, import.meta.url).href` para assets funcionarem com o bundler.
