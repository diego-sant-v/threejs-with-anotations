# Three.js — Parte 3/5: Iluminação, Sombras e Névoa

> Série completa: 1) Fundamentos e Setup · 2) Geometrias, Materiais e Texturas · 3) **Iluminação, Sombras e Névoa** · 4) Animação, Interatividade e GUI · 5) Shaders, Modelos 3D e Bundler

---

## Os 3 tipos de iluminação usados

| Tipo | Vem de onde? | Tem direção/posição específica? | Uso típico |
|---|---|---|---|
| `AmbientLight` | de todas as direções, uniformemente | ❌ Não | luz base, evita áreas 100% pretas |
| `DirectionalLight` | uma direção fixa (como o sol) | ✅ Direção (não a posição em si) | luz principal da cena, sombras longas e paralelas |
| `SpotLight` | um ponto específico, em forma de cone | ✅ Posição + ângulo | holofote, lanterna, luz focada |

### AmbientLight

```js
const ambientLight = new THREE.AmbientLight(0x333333); // cor da luz ambiente
scene.add(ambientLight);
```

Docs: https://threejs.org/docs/#api/en/lights/AmbientLight

### DirectionalLight

```js
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8); // cor, intensidade
scene.add(directionalLight);
directionalLight.position.set(-30, 50, 0);
directionalLight.castShadow = true; // essa luz projeta sombras
directionalLight.shadow.camera.bottom = -12; // ajusta a "câmera" da sombra (ver seção Sombras)

const dLightHelper = new THREE.DirectionalLightHelper(directionalLight, 5);
// scene.add(dLightHelper); // ajuda a visualizar a direção da luz
```

Docs: https://threejs.org/docs/#api/en/lights/DirectionalLight

### SpotLight

```js
const spotLight = new THREE.SpotLight(0xffffff);
scene.add(spotLight);
spotLight.position.set(-100, 100, 0);
spotLight.castShadow = true;
spotLight.angle = 0.2; // ângulo do cone de luz, em radianos

const sLightHelper = new THREE.SpotLightHelper(spotLight);
scene.add(sLightHelper); // mostra visualmente o cone/direção da luz
```

> `sLightHelper` precisa ser atualizado manualmente sempre que a luz muda (feito no loop de animação — ver Parte 4):
> ```js
> sLightHelper.update();
> ```

Docs: https://threejs.org/docs/#api/en/lights/SpotLight

---

## Sombras

Sombras no Three.js têm **3 interruptores** que precisam estar todos ligados:

1. `renderer.shadowMap.enabled = true` — habilita sombras no renderer (uma vez, global).
2. `luz.castShadow = true` — a luz específica projeta sombra.
3. `objeto.castShadow = true` (quem projeta) e `objeto.receiveShadow = true` (quem recebe).

```js
renderer.shadowMap.enabled = true; // (1) global

directionalLight.castShadow = true; // (2) esta luz projeta sombra

sphereMesh.castShadow = true;   // (3) a esfera projeta sombra
planeMesh.receiveShadow = true; // (3) o plano recebe (exibe) a sombra
```

### A "câmera" da sombra

Uma luz direcional/spot calcula sombras a partir do ponto de vista de uma câmera interna (`light.shadow.camera`). Se a área coberta por essa câmera for pequena/mal ajustada, sombras aparecem cortadas.

```js
directionalLight.shadow.camera.bottom = -12; // aumenta a área da câmera de sombra pra baixo
```

Para depurar visualmente essa câmera:
```js
const dLightShadowHelper = new THREE.CameraHelper(directionalLight.shadow.camera);
scene.add(dLightShadowHelper);
```

---

## Névoa (Fog)

Cria um efeito de profundidade: objetos mais distantes ficam "encobertos" pela cor da névoa.

| Tipo | Comportamento |
|---|---|
| `THREE.Fog(cor, near, far)` | névoa linear entre duas distâncias |
| `THREE.FogExp2(cor, densidade)` | névoa exponencial, mais suave e realista |

```js
// scene.fog = new THREE.Fog(0xffffff, 0, 200); // linear
scene.fog = new THREE.FogExp2(0xffffff, 0.01); // exponencial

// Dica: usar a cor da névoa como cor de fundo evita um "corte" visível no horizonte
// renderer.setClearColor(scene.fog.color);
```

Docs: https://threejs.org/docs/#api/en/scenes/FogExp2

---

## Resumo rápido desta parte

- [x] `AmbientLight` ilumina tudo igualmente, sem direção.
- [x] `DirectionalLight` simula sol; boa para sombras longas.
- [x] `SpotLight` simula holofote, tem ângulo e posição.
- [x] Sombra exige 3 flags: `renderer.shadowMap.enabled`, `light.castShadow`, `mesh.castShadow`/`mesh.receiveShadow`.
- [x] `light.shadow.camera` controla a área onde sombras são calculadas.
- [x] `FogExp2` cria profundidade visual de forma simples.
