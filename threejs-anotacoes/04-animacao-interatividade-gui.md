# Three.js — Parte 4/5: Animação, Interatividade e dat.GUI

> Série completa: 1) Fundamentos e Setup · 2) Geometrias, Materiais e Texturas · 3) Iluminação, Sombras e Névoa · 4) **Animação, Interatividade e GUI** · 5) Shaders, Modelos 3D e Bundler

---

## O loop de animação

O Three.js re-renderiza a cena a cada frame através de uma função de callback registrada em `renderer.setAnimationLoop`. Essa função roda em torno de 60x por segundo (depende da taxa de atualização do monitor).

```js
function animate(time) {
    // `time` = milissegundos desde que a página carregou

    boxMesh.rotation.x = time / 1000;
    boxMesh.rotation.y = time / 1000;

    renderer.render(scene, camera); // sempre por último: desenha o frame atual
}

renderer.setAnimationLoop(animate);
```

> Por que dividir `time` por `1000`? `time` vem em milissegundos; dividir por 1000 converte pra segundos, deixando a rotação mais lenta e previsível.

Docs: https://threejs.org/docs/#api/en/renderers/WebGLRenderer.setAnimationLoop

---

## Animação baseada em variável de progresso (`step`)

Para animações periódicas (subir/descer, pulsar), é comum acumular um valor a cada frame e aplicar uma função trigonométrica:

```js
let step = 0;

function animate(time) {
    step += options.speed; // incrementa a cada frame
    sphereMesh.position.y = 10 * Math.abs(Math.sin(step));
    // Math.sin(step) oscila entre -1 e 1
    // Math.abs(...) garante que nunca fique negativo (esfera não afunda no chão)
    // multiplicar por 10 define a altura máxima do "pulo"
}
```

---

## Deformação contínua de geometria dentro do loop

Combinando o conceito da Parte 2 (editar `position.array`) com o loop de animação, dá pra criar um efeito de "vibração"/ruído constante:

```js
function animate(time) {
    plane2Mesh.geometry.attributes.position.array[0] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.array[1] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.array[2] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.array[lastPointZ] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.needsUpdate = true; // repetir a cada frame!
}
```

---

## dat.GUI — interface gráfica para depuração

`dat.GUI` cria painéis simples com sliders, checkboxes e seletor de cor, para ajustar variáveis em tempo real sem precisar editar código.

```js
import * as dat from 'dat.gui';

const gui = new dat.GUI();

const options = {
    sphereColor: '#ffea00',
    wireframe: false, // precisa existir aqui para o dat.gui criar o checkbox corretamente
    speed: 0.01,
    angle: 0.2,
    penumbra: 0,
    intensity: 1,
};

// Seletor de cor
gui.addColor(options, 'sphereColor').onChange(function (e) {
    sphereMesh.material.color.set(e);
});

// Checkbox (boolean)
gui.add(options, 'wireframe').onChange(function (e) {
    sphereMesh.material.wireframe = e;
});

// Sliders numéricos (min, max)
gui.add(options, 'speed', 0, 1);
gui.add(options, 'angle', 0, 1);
gui.add(options, 'penumbra', 0, 1);
gui.add(options, 'intensity', 0, 1);
```

E dentro do `animate`, os valores editados na GUI são lidos e aplicados nos objetos reais:
```js
function animate(time) {
    spotLight.angle = options.angle;
    spotLight.penumbra = options.penumbra;
    spotLight.intensity = options.intensity;
}
```

> **Padrão importante**: a GUI nunca controla o objeto 3D diretamente — ela edita um objeto plano (`options`), e o código do `animate`/`onChange` é quem repassa esses valores pros objetos da cena. Isso mantém o dat.GUI desacoplado da lógica 3D.

Docs: https://github.com/dataarts/dat.gui

---

## Interatividade com o mouse: Raycaster

`Raycaster` "atira" um raio invisível a partir da câmera, na direção do mouse, e detecta em quais objetos esse raio bate. É a base de qualquer clique/hover em 3D.

### 1. Capturar a posição do mouse (normalizada entre -1 e 1)

```js
const mousePosition = new THREE.Vector2();

window.addEventListener('mousemove', function (e) {
    mousePosition.x = (e.clientX / window.innerWidth) * 2 - 1;
    mousePosition.y = -(e.clientY / window.innerHeight) * 2 + 1;
});
```
- `clientX / innerWidth` dá um valor de `0` a `1`.
- `* 2 - 1` remapeia para `-1` a `1` (formato que o Three.js espera).
- O eixo `y` é invertido (`-`) porque a tela cresce pra baixo, mas o Three.js espera cima = positivo.

### 2. Criar o raycaster e testar interseção a cada frame

```js
const raycaster = new THREE.Raycaster();
box2Mesh.name = 'theBox'; // nome útil para identificar o objeto em debug

function animate(time) {
    raycaster.setFromCamera(mousePosition, camera);
    const intersects = raycaster.intersectObject(box2Mesh);

    if (intersects.length > 0) {
        // o mouse está "em cima" do box2Mesh (sem precisar de clique)
        box2Mesh.rotation.x = time / 1000;
        box2Mesh.rotation.y = time / 1000;
    }
}
```

- `intersectObject(obj)` testa contra **um** objeto.
- `intersectObjects([obj1, obj2, ...])` testa contra **vários** de uma vez.
- Cada item de `intersects` traz dados como `distance`, `point` (coordenada exata do impacto) e `object`.

Docs: https://threejs.org/docs/#api/en/core/Raycaster

---

## Resumo rápido desta parte

- [x] `renderer.setAnimationLoop(animate)` é o coração de toda animação.
- [x] Combine `Math.sin`/`Math.abs` com uma variável acumuladora (`step`) para animações cíclicas.
- [x] `dat.GUI` edita um objeto `options` simples; o código real aplica esses valores nos objetos 3D.
- [x] `Raycaster` + posição normalizada do mouse = detecção de "mouse sobre objeto" em 3D.
