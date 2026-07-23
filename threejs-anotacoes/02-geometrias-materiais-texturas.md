# Three.js — Parte 2/5: Geometrias, Materiais e Texturas

> Série completa: 1) Fundamentos e Setup · 2) **Geometrias, Materiais e Texturas** · 3) Iluminação, Sombras e Névoa · 4) Animação, Interatividade e GUI · 5) Shaders, Modelos 3D e Bundler

---

## Geometria + Material = Mesh

Todo objeto 3D visível na cena é um **Mesh**, formado pela combinação de:

- **Geometry**: a forma/estrutura (vértices, faces) do objeto.
- **Material**: a aparência (cor, textura, brilho, transparência) do objeto.

```js
const boxGeometry = new THREE.BoxGeometry(); // cubo 1x1x1 por padrão
const boxMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const boxMesh = new THREE.Mesh(boxGeometry, boxMaterial);
scene.add(boxMesh);
```

Docs: https://threejs.org/docs/#api/en/objects/Mesh

---

## Geometrias usadas no projeto

| Geometria | Parâmetros usados | Observação |
|---|---|---|
| `BoxGeometry` | `(largura, altura, profundidade)` — sem args = 1x1x1 | cubo |
| `PlaneGeometry` | `(largura, altura, segmentosLargura, segmentosAltura)` | plano; segmentos extras permitem deformação por vértice |
| `SphereGeometry` | `(raio, segmentosLargura, segmentosAltura)` | esfera; mais segmentos = mais suave (e mais pesado) |

```js
const planeGeometry = new THREE.PlaneGeometry(30, 30);          // 1x1 segmento
const plane2Geometry = new THREE.PlaneGeometry(30, 30, 10, 10); // 10x10 segmentos (mais vértices)
const sphereGeometry = new THREE.SphereGeometry(4, 1000, 1000); // esfera bem detalhada
```

Docs:
- `BoxGeometry`: https://threejs.org/docs/#api/en/geometries/BoxGeometry
- `PlaneGeometry`: https://threejs.org/docs/#api/en/geometries/PlaneGeometry
- `SphereGeometry`: https://threejs.org/docs/#api/en/geometries/SphereGeometry

---

## Materiais: com luz vs sem luz

| Material | Reage à luz? | Uso típico |
|---|---|---|
| `MeshBasicMaterial` | ❌ Não | cor sólida "chapada", ignora luzes da cena |
| `MeshStandardMaterial` | ✅ Sim | material realista (PBR), recebe sombra/iluminação |

```js
// Sem luz — cor sempre igual, não escurece nem clareia
const sphereMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff, wireframe: false });

// Com luz — reage a AmbientLight, DirectionalLight, SpotLight etc.
const planeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide, // renderiza os dois lados da face (por padrão só a frente é visível)
});
```

Docs:
- `MeshBasicMaterial`: https://threejs.org/docs/#api/en/materials/MeshBasicMaterial
- `MeshStandardMaterial`: https://threejs.org/docs/#api/en/materials/MeshStandardMaterial

### `wireframe`

Mostra só as arestas da geometria (útil para depurar a malha):
```js
const plane2Material = new THREE.MeshStandardMaterial({ color: 0xffffff, wireframe: true });
```

---

## Multi-materiais (um material por face)

Um `BoxGeometry` tem 6 faces. É possível passar um **array de materiais**, um para cada face, na ordem: `[direita, esquerda, topo, baixo, frente, trás]`.

```js
const box2MultiMaterial = [
    new THREE.MeshBasicMaterial({ map: textureLoader.load(stars) }),
    new THREE.MeshBasicMaterial({ map: textureLoader.load(stars) }),
    new THREE.MeshBasicMaterial({ map: textureLoader.load(nebula) }),
    new THREE.MeshBasicMaterial({ map: textureLoader.load(stars) }),
    new THREE.MeshBasicMaterial({ map: textureLoader.load(nebula) }),
    new THREE.MeshBasicMaterial({ map: textureLoader.load(stars) }),
];
const box2Mesh = new THREE.Mesh(box2Geometry, box2MultiMaterial);
```

> Depois de criado, dá pra trocar a textura de um material específico em runtime:
> ```js
> box2Mesh.material.map = textureLoader.load(nebula);
> ```

---

## Texturas

### `TextureLoader` — carregar uma imagem como textura de um material

```js
const textureLoader = new THREE.TextureLoader();
const boxMaterial = new THREE.MeshBasicMaterial({ map: textureLoader.load(nebula) });
```

### `CubeTextureLoader` — skybox (fundo em 360°)

Recebe um array com **6 imagens**, uma para cada face de um cubo que envolve toda a cena:

```js
const cubeTextureLoader = new THREE.CubeTextureLoader();
scene.background = cubeTextureLoader.load([
    nebula, nebula, // direita, esquerda
    stars,  stars,  // topo, baixo
    stars,  stars,  // frente, trás
]);
```

Docs:
- `TextureLoader`: https://threejs.org/docs/#api/en/loaders/TextureLoader
- `CubeTextureLoader`: https://threejs.org/docs/#api/en/loaders/CubeTextureLoader

---

## Manipulando vértices manualmente (BufferGeometry)

Toda geometria guarda seus vértices em `geometry.attributes.position.array` — um array **plano** (flat) de números, onde cada grupo de 3 valores é um ponto `[x, y, z]`.

```js
const plane2Mesh = new THREE.Mesh(plane2Geometry, plane2Material);
scene.add(plane2Mesh);

// Altera manualmente componentes específicos do array de posições:
plane2Mesh.geometry.attributes.position.array[0] -= 10 * Math.random(); // x do vértice 0
plane2Mesh.geometry.attributes.position.array[1] -= 10 * Math.random(); // y do vértice 0
plane2Mesh.geometry.attributes.position.array[2] -= 10 * Math.random(); // z do vértice 0

const lastPointZ = plane2Mesh.geometry.attributes.position.array.length - 1;
plane2Mesh.geometry.attributes.position.array[lastPointZ] -= 10 * Math.random();

// IMPORTANTÍSSIMO: sem isso, a mudança não aparece na tela!
plane2Mesh.geometry.attributes.position.needsUpdate = true;
```

> ⚠️ **Lição aprendida**: alterar `position.array` diretamente **não** atualiza o que é renderizado por si só. É obrigatório setar `geometry.attributes.position.needsUpdate = true` depois de qualquer alteração manual — inclusive dentro do loop de animação, se a deformação for contínua (ver Parte 4).

---

## Resumo rápido desta parte

- [x] `Mesh` = `Geometry` + `Material`.
- [x] `MeshBasicMaterial` ignora luz; `MeshStandardMaterial` reage à luz.
- [x] Arrays de materiais permitem 1 textura por face de um `BoxGeometry`.
- [x] `CubeTextureLoader` cria o fundo/skybox da cena com 6 imagens.
- [x] Editar vértices manualmente exige `needsUpdate = true` para refletir na tela.
