# Three.js — Parte 5/5: Shaders Customizados, Modelos 3D (GLTF) e Problemas com o Bundler

> Série completa: 1) Fundamentos e Setup · 2) Geometrias, Materiais e Texturas · 3) Iluminação, Sombras e Névoa · 4) Animação, Interatividade e GUI · 5) **Shaders, Modelos 3D e Bundler**

---

## O que é um Shader

Um **shader** é um pequeno programa que roda **na GPU**, escrito em **GLSL** (OpenGL Shading Language), responsável por calcular:

- **Vertex Shader**: a posição final de cada vértice da geometria.
- **Fragment Shader**: a cor final de cada pixel desenhado.

O `ShaderMaterial` do Three.js permite escrever esses dois programas manualmente, no lugar de usar um material pronto (`MeshBasicMaterial`, `MeshStandardMaterial`, etc.).

```js
const vShader = `
    void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fShader = `
    void main() {
        gl_FragColor = vec4(1.0, 0.1, 0.3, 1.0); // cor RGBA fixa (rosa)
    }
`;

const sphere2Material = new THREE.ShaderMaterial({
    vertexShader: vShader,
    fragmentShader: fShader,
});

const sphere2Mesh = new THREE.Mesh(sphere2Geometry, sphere2Material);
scene.add(sphere2Mesh);
```

### Variáveis "mágicas" disponíveis no GLSL do Three.js

| Variável | Onde | O que é |
|---|---|---|
| `position` | vertex shader | posição do vértice atual (local, antes de transformar) |
| `projectionMatrix` | vertex shader | matriz de projeção da câmera (fornecida automaticamente) |
| `modelViewMatrix` | vertex shader | combina posição/rotação do objeto + câmera |
| `gl_Position` | vertex shader | **saída obrigatória**: posição final do vértice na tela |
| `gl_FragColor` | fragment shader | **saída obrigatória**: cor final do pixel (`vec4(r, g, b, a)`, 0 a 1) |

> ⚠️ **Erro comum**: usar uma variável que não existe no shader (ex.: `color` sem declará-la) quebra a compilação do shader silenciosamente/com erro no console do navegador. Toda variável usada precisa ser declarada (`varying`, `uniform`) ou ser uma das globais acima.

> ⚠️ **Erro comum #2**: confundir o nome da propriedade do `ShaderMaterial`. É `vertexShader` e `fragmentShader` — **não** `vertexColors` (essa é uma propriedade diferente, para cores por vértice).

Docs:
- `ShaderMaterial`: https://threejs.org/docs/#api/en/materials/ShaderMaterial
- GLSL Shading Language (Khronos): https://www.khronos.org/opengl/wiki/Core_Language_(GLSL)

---

## Carregando modelos 3D prontos (GLTFLoader)

Além de criar geometrias na mão, o Three.js pode carregar **modelos 3D completos** exportados de programas como Blender, no formato `.glb`/`.gltf` (glTF = GL Transmission Format, um padrão aberto e leve para modelos 3D).

```js
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const monkeyUrl = new URL('../assets/monkey.glb', import.meta.url).href;

const assetLoader = new GLTFLoader();

assetLoader.load(
    monkeyUrl,
    function (gltf) {              // onLoad: chamado quando o modelo termina de carregar
        const model = gltf.scene;   // a cena/objeto raiz dentro do arquivo carregado
        model.position.set(0, 4, 0);
        // model.scale.set(0.5, 0.5, 0.5);       // redimensiona o modelo
        // model.rotation.set(0, Math.PI / 4, 0); // rotaciona o modelo
        scene.add(model);
    },
    undefined,                     // onProgress (opcional, não usado aqui)
    function (error) {              // onError
        console.error(error);
    }
);
```

Docs: https://threejs.org/docs/#examples/en/loaders/GLTFLoader

### `.glb` vs `.gltf`

| Formato | O que é |
|---|---|
| `.gltf` | JSON (texto) + arquivos separados (texturas, binários) |
| `.glb` | tudo empacotado em **um único arquivo binário** — mais simples de mover/importar |

---

## Troubleshooting real enfrentado neste projeto (Parcel)

Esta seção documenta problemas reais que apareceram ao rodar `parcel ./src/index.html`, para não repetir o mesmo erro no futuro.

### 1. Resolver caminho errado de asset

```
@parcel/core: Failed to resolve '../img/monkey.jpg' from './src/js/scripts.js'
@parcel/resolver-default: Cannot load file '../img/monkey.jpg' in './src/js'.
💡 Did you mean '../img/nebula.jpg'?
```

**Causa**: o arquivo referenciado não existe nesse caminho/extensão.
**Lição**: o Parcel sugere o arquivo mais parecido que existe de verdade — sempre ler essa dica antes de sair caçando o erro manualmente. Nesse caso específico, o "monkey" era um **modelo 3D**, então a extensão certa não era `.jpg` (imagem), e sim `.glb`/`.gltf`, e ele estava em `src/assets/`, não em `src/img/`.

**Correção**:
```js
// ❌ errado
const monkeyUrl = new URL('../img/monkey.jpg', import.meta.url).href;
const monkeyUrl = new URL('../models/monkey/monkey.gltf', import.meta.url).href;

// ✅ certo (caminho e extensão reais do arquivo)
const monkeyUrl = new URL('../assets/monkey.glb', import.meta.url).href;
```

### 2. Colocar shaders GLSL dentro de `<script>` no HTML

Uma prática comum em tutoriais antigos de Three.js (pré-bundler) é escrever o shader direto no HTML:
```html
<script id="vertexShader" type="x-shader/x-vertex">
    void main() { ... }
</script>
```

Com o Parcel, isso **falha sempre**, com uma variação do mesmo erro:
```
@parcel/core: No transformers found for src/index.x-vertex.
@parcel/core: No transformers found for src/index.vertex.
@parcel/core: No transformers found for src/index.plain.
```

**Causa confirmada por teste**: o Parcel tenta encontrar um *transformer* (plugin) para **qualquer** `type` de `<script>` que não seja um tipo de JavaScript reconhecido (`module`, `text/javascript`, ou o atributo ausente). Testamos `x-shader/x-vertex`, `vertex`/`fragment` e até `text/plain` — todos falharam do mesmo jeito. Não é sobre escolher o nome certo de `type`; é uma limitação de como esse bundler processa a tag `<script>`.

**Solução usada neste projeto**: manter o código GLSL como *template strings* (`` ` ``) direto no arquivo `.js`, sem depender de tags `<script>` no HTML:
```js
const vShader = `
    void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;
const fShader = `
    void main() {
        gl_FragColor = vec4(1.0, 0.1, 0.3, 1.0);
    }
`;
```

**Alternativas mais avançadas** (não usadas aqui, mas válidas para o futuro):
- Criar arquivos `.vert`/`.frag` separados e importar com o esquema `bundle-text:` do Parcel (ex.: `import vShader from 'bundle-text:./shaders/vertex.vert';`), que injeta o conteúdo do arquivo como string.
- Criar um `.parcelrc` customizado registrando um transformer "raw" para essas extensões (mais configuração, mais frágil).

---

## Resumo rápido desta parte

- [x] `ShaderMaterial` = controle manual de `vertexShader` (posição) e `fragmentShader` (cor).
- [x] `gl_Position` e `gl_FragColor` são saídas obrigatórias dos shaders.
- [x] `GLTFLoader` carrega modelos `.glb`/`.gltf` prontos (ex.: exportados do Blender).
- [x] Erros do Parcel sobre "Cannot load file" geralmente já sugerem o caminho certo.
- [x] Shaders GLSL não devem ficar em `<script>` no HTML quando o projeto usa Parcel — usar template strings no JS.
