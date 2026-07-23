import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';//importa os controles de camera, que permitem que a camera seja controlada pelo mouse.
import * as dat from 'dat.gui';//importa o dat.gui, que é uma biblioteca que permite criar uma interface gráfica para controlar variáveis do código.
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';//importa o carregador de modelos 3d, que permite carregar modelos 3d no formato gltf.
const renderer = new THREE.WebGLRenderer();//WebGl é o renderizador que vai ser usado para renderizar a cena
const nebula = new URL('../img/nebula.jpg', import.meta.url).href;
const stars = new URL('../img/stars.jpg', import.meta.url).href;
const monkeyUrl = new URL('../assets/monkey.glb', import.meta.url).href;

renderer.setSize(window.innerWidth, window.innerHeight);//seta o tamanho do renderizador para o tamanho da tela, no caso, a tela inteira.
renderer.shadowMap.enabled = true;//habilita o mapa de sombras, que é usado para criar sombras realistas na cena.

document.body.appendChild(renderer.domElement);//adiciona o renderizador ao body do html, para que ele seja exibido na tela.

//quando falamos em 3d, nos refirimos a um sistema de coordenadas cartesianas, que é composto por 3 eixos: x, y e z. 
// o eixo x é o eixo horizontal.
// o eixo y é o eixo vertical. podemos pensar nele como o eixo da altura.
// o eixo z é o eixo de profundidade, que vai para dentro da tela. 
// o ponto de origem (0, 0, 0) é o ponto onde os 3 eixos se encontram.

//precisamos criar o cenario, que é o local onde os objetos vão ser renderizados. para isso, vamos criar uma cena.
// depois, precisamos criar uma camera, que é o local de onde vamos observar a cena. ela simula a perspectiva humana, ou seja, objetos mais distantes parecem menores do que objetos mais próximos.
// por fim, precisamos criar um objeto 3d, que é o que vamos renderizar na cena.

// existem 2 tipos de cameras: a camera ortográfica e a camera perspectiva. 
// a camera perspectiva é a que mais se aproxima da visão humana, 
// enquanto a camera ortográfica é mais usada para jogos 2d, pois não tem perspectiva.

const scene = new THREE.Scene();//cria a cena

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);//cria a camera perspectiva. os parametros são: fov (field of view), aspect (aspect ratio), near (distancia minima de renderização) e far (distancia maxima de renderização).
//fov = field of view, é o angulo de visão da camera. quanto maior o fov, mais a camera consegue enxergar. quanto menor o fov, mais a camera consegue enxergar.
//aspect = aspect ratio, é a proporção da tela. no caso, estamos usando a proporção da tela inteira.
//near = distancia minima de renderização, é a distancia minima que a camera consegue enxergar. objetos mais próximos do que essa distancia não serão renderizados.
//far = distancia maxima de renderização, é a distancia maxima que a camera consegue enxergar. objetos mais distantes do que essa distancia não serão renderizados.

const controls = new OrbitControls(camera, renderer.domElement);//cria os controles da camera. o primeiro parametro é a camera que vai ser controlada e o segundo parametro é o elemento que vai receber os eventos do mouse. no caso, estamos usando o renderizador, que é o elemento que está sendo exibido na tela.

const axesHelper = new THREE.AxesHelper(5);//cria um helper que mostra os eixos x, y e z. o parametro é o tamanho do helper.
scene.add(axesHelper);//adiciona o helper à cena.

//camera.position.z = 5;//posiciona a camera no eixo z, para que possamos enxergar os objetos da cena.
//camera.position.y = 2;//posiciona a camera no eixo y, para que possamos enxergar os objetos da cena.
//camera.position.x = 2;//posiciona a camera no eixo x, para que possamos enxergar os objetos da cena.
//podemos setar os 3 de um vez só:
camera.position.set(-10, 30, 30);//posiciona a camera no eixo x, y e z, para que possamos enxergar os objetos da cena.
controls.update();//atualiza os controles da camera, para que possamos enxergar os objetos da cena.

const boxGeometry = new THREE.BoxGeometry();//cria a geometria do cubo. podemos passar os parametros de largura, altura e profundidade, mas se não passarmos, ele vai criar um cubo de 1x1x1.
const boxMaterial = new THREE.MeshBasicMaterial(
    { 
        color: 0x00ff00,

     }
);//cria o material do cubo. podemos passar os parametros de cor, textura, etc. no caso, estamos passando a cor verde.
const boxMesh = new THREE.Mesh(boxGeometry, boxMaterial);//cria o mesh do cubo, que é a combinação da geometria e do material. o mesh é o objeto 3d que vai ser renderizado na cena.
scene.add(boxMesh);//adiciona o cubo à cena.
const planeGeometry = new THREE.PlaneGeometry(30, 30);//cria a geometria do plano. podemos passar os parametros de largura e altura, mas se não passarmos, ele vai criar um plano de 1x1.
const planeMaterial = new THREE.MeshStandardMaterial(
    {
        color: 0xffffff,
        side: THREE.DoubleSide
    }
);//cria o material do plano. podemos passar os parametros de cor, textura, etc. no caso, estamos passando a cor branca e definindo que o plano é visível dos dois lados.
const planeMesh = new THREE.Mesh(planeGeometry, planeMaterial);//cria o mesh do plano, que é a combinação da geometria e do material. o mesh é o objeto 3d que vai ser renderizado na cena.
scene.add(planeMesh);//adiciona o plano à cena.
planeMesh.rotation.x = Math.PI / 2;//rotaciona o plano no eixo x, para que ele fique na horizontal. o valor é em radianos, então estamos rotacionando 90 graus.
planeMesh.receiveShadow = true;//habilita o recebimento de sombras no plano, para que possamos enxergar as sombras dos objetos da cena.
const gridhelper = new THREE.GridHelper(30);//cria um helper que mostra uma grade no plano. o parametro é o tamanho da grade.
scene.add(gridhelper);//adiciona o grid helper à cena.

const sphereGeometry = new THREE.SphereGeometry(4, 1000, 1000);//cria a geometria da esfera. podemos passar os parametros de raio, largura e altura, mas se não passarmos, ele vai criar uma esfera de raio 1.
const sphereMaterial = new THREE.MeshBasicMaterial({color: 0x0000ff, wireframe: false});//cria o material da esfera. podemos passar os parametros de cor, textura, etc. no caso, estamos passando a cor azul e definindo que a esfera é wireframe.
const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
scene.add(sphereMesh);//adiciona a esfera à cena.

sphereMesh.position.set(-4, 4, 0);//posiciona a esfera no eixo x, y e z, para que possamos enxergar os objetos da cena.
sphereMesh.castShadow = true;//habilita a emissão de sombras na esfera, para que possamos enxergar as sombras dos objetos da cena.
const ambientLight = new THREE.AmbientLight(0x333333);//cria a luz ambiente, que é a luz que ilumina todos os objetos da cena de forma uniforme. o parametro é a cor da luz.
scene.add(ambientLight);//adiciona a luz ambiente à cena.
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);//cria a luz direcional, que é a luz que ilumina os objetos da cena de forma direcionada. o primeiro parametro é a cor da luz e o segundo parametro é a intensidade da luz.
scene.add(directionalLight);//adiciona a luz direcional à cena.
directionalLight.position.set(-30, 50, 0);//posiciona a luz direcional no eixo x, y e z, para que possamos enxergar os objetos da cena.
directionalLight.castShadow = true;//habilita a emissão de sombras na luz direcional, para que possamos enxergar as sombras dos objetos da cena.
directionalLight.shadow.camera.bottom = -12;//define a posição da câmera da luz direcional no eixo y, para que possamos enxergar os objetos da cena. o valor é negativo, pois a câmera da luz direcional está posicionada acima da cena.
const dLightHelper = new THREE.DirectionalLightHelper(directionalLight, 5);//cria um helper que mostra a direção da luz direcional. o primeiro parametro é a luz direcional e o segundo parametro é o tamanho do helper.
//const dLightShadowHelper = new THREE.CameraHelper(directionalLight.shadow.camera);//cria um helper que mostra a câmera da luz direcional. o parametro é a câmera da luz direcional.
//scene.add(dLightShadowHelper);//adiciona o helper da câmera da luz direcional à cena.

//scene.add(dLightHelper);//adiciona o helper da luz direcional à cena.
const spotLight = new THREE.SpotLight(0xffffff);//cria a luz spot, que é a luz que ilumina os objetos da cena de forma direcionada e com um ângulo definido. o parametro é a cor da luz.
scene.add(spotLight);

spotLight.position.set(-100, 100, 0);//posiciona a luz spot no eixo x, y e z, para que possamos enxergar os objetos da cena.
spotLight.castShadow = true;//habilita a emissão de sombras na luz spot, para que possamos enxergar as sombras dos objetos da cena.
spotLight.angle = 0.2;//define o ângulo da luz spot, para que possamos enxergar os objetos da cena. o valor é em radianos, então estamos definindo um ângulo de 11,46 graus.
const sLightHelper = new THREE.SpotLightHelper(spotLight);//cria um helper que mostra a direção da luz spot. o parametro é a luz spot.
scene.add(sLightHelper);
//scene.fog = new THREE.Fog(0xffffff, 0, 200);//cria a névoa na cena, que é usada para criar um efeito de profundidade. 
// o primeiro parametro é a cor da névoa, o segundo parametro é a distância mínima da névoa e o terceiro parametro é a distância máxima da névoa.
scene.fog = new THREE.FogExp2(0xffffff, 0.01);//cria a névoa na cena, que é usada para criar um efeito de profundidade.
//renderer.setClearColor(scene.fog.color);//define a cor de fundo do renderizador para a cor da névoa, para que possamos enxergar os objetos da cena.
const textureLoader = new THREE.TextureLoader();//cria o carregador de texturas, que é usado para carregar as texturas da cena.
//scene.background = textureLoader.load(stars);//define a textura de fundo da cena para a textura da nebulosa, para que possamos enxergar os objetos da cena.
const cubeTextureLoader = new THREE.CubeTextureLoader();//cria o carregador de texturas em cubo, que é usado para carregar as texturas da cena.
scene.background = cubeTextureLoader.load([
    nebula,
    nebula,
    stars,
    stars,
    stars,
    stars
]);

const box2Geometry = new THREE.BoxGeometry(4, 4, 4);//cria a geometria do cubo. podemos passar os parametros de largura, altura e profundidade, mas se não passarmos, ele vai criar um cubo de 1x1x1.
const box2Material = new THREE.MeshBasicMaterial(
    { 
        //color: 0x00ff00,
        //map: textureLoader.load(nebula)
    }
);//cria o material do cubo. podemos passar os parametros de cor, textura, etc. no caso, estamos passando a cor verde.

const box2MultiMaterial = [
    new THREE.MeshBasicMaterial({map: textureLoader.load(stars)}),
    new THREE.MeshBasicMaterial({map: textureLoader.load(stars)}),
    new THREE.MeshBasicMaterial({map: textureLoader.load(nebula)}),
    new THREE.MeshBasicMaterial({map: textureLoader.load(stars)}),
    new THREE.MeshBasicMaterial({map: textureLoader.load(nebula)}),
    new THREE.MeshBasicMaterial({map: textureLoader.load(stars)}),
]
const box2Mesh = new THREE.Mesh(box2Geometry, box2MultiMaterial);//cria o mesh do cubo, que é a combinação da geometria e do material. o mesh é o objeto 3d que vai ser renderizado na cena.
scene.add(box2Mesh);//adiciona o cubo à cena.

box2Mesh.material.map = textureLoader.load(nebula);//define a textura do cubo para a textura da nebulosa, para que possamos enxergar os objetos da cena.
const plane2Geometry = new THREE.PlaneGeometry(30, 30, 10, 10);//cria a geometria do plano. os segmentos extras permitem deformar a malha com mais detalhe.
const plane2Material = new THREE.MeshStandardMaterial(
    {
        color: 0xffffff,
        wireframe: true,
    });//cria o material do plano. podemos passar os parametros de cor, textura, etc. no caso, estamos passando a cor branca.
const plane2Mesh = new THREE.Mesh(plane2Geometry, plane2Material);//cria o mesh do plano, que é a combinação da geometria e do material. o mesh é o objeto 3d que vai ser renderizado na cena.
scene.add(plane2Mesh);//adiciona o plano à cena.
plane2Mesh.position.set(10, 0, 10);//posiciona o plano no eixo x, y e z, para que possamos enxergar os objetos da cena.
plane2Mesh.geometry.attributes.position.array[0] -= 10 * Math.random();//altera a posição do primeiro vértice do plano no eixo x, para que possamos enxergar os objetos da cena.
plane2Mesh.geometry.attributes.position.array[1] -= 10 * Math.random();
plane2Mesh.geometry.attributes.position.array[2] -= 10 * Math.random();
const lastPointZ = plane2Mesh.geometry.attributes.position.array.length - 1;
plane2Mesh.geometry.attributes.position.array[lastPointZ] -= 10 * Math.random();
plane2Mesh.geometry.attributes.position.needsUpdate = true;
const vShader = `
    void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;//codigo do vertex shader. define a posição de cada vértice da geometria.
const fShader = `
    void main() {
        gl_FragColor = vec4(1.0, 0.1, 0.3, 1.0);
    }
`;//codigo do fragment shader. define a cor de cada pixel da geometria.
const sphere2Geometry = new THREE.SphereGeometry(4, 1000, 1000);//cria a geometria da esfera. podemos passar os parametros de raio, largura e altura, mas se não passarmos, ele vai criar uma esfera de raio 1.
const sphere2Material = new THREE.ShaderMaterial(
    {
        vertexShader: vShader,
        fragmentShader: fShader,
    }
);//cria o material da esfera. podemos passar os parametros de cor, textura, etc. no caso, estamos passando a cor azul e definindo que a esfera é wireframe.
const sphere2Mesh = new THREE.Mesh(sphere2Geometry, sphere2Material);
scene.add(sphere2Mesh);//adiciona a esfera à cena.
sphere2Mesh.position.set(6, 4, 0);//posiciona a segunda esfera longe da primeira para que o shader fique visível.
const assetLoader = new GLTFLoader();//cria o carregador de modelos 3d, que é usado para carregar modelos 3d no formato gltf.
assetLoader.load(monkeyUrl, function(gltf){//carrega o modelo 3d do macaco. o primeiro parametro é a url do modelo 3d e o segundo parametro é a função que vai ser chamada quando o modelo 3d for carregado.
    const model = gltf.scene;//    model.scale.set(0.5, 0.5, 0.5);//redimensiona o modelo 3d do macaco. o valor é o fator de escala no eixo x, y e z.
    model.position.set(0, 4, 0);//    model.rotation.set(0, Math.PI / 4, 0);//rotaciona o modelo 3d do macaco. o valor é o ângulo de rotação no eixo x, y e z.
    scene.add(model);//adiciona o modelo 3d do macaco à cena.
}, undefined, function(error){//    console.error(error);//exibe o erro no console, caso o modelo 3d do macaco não seja carregado.
    console.error(error);
});
const gui = new dat.GUI();//cria a interface gráfica do dat.gui, que vai ser usada para controlar as variáveis do código.
//box2Mesh.position.set(0, 15, 10);//posiciona o cubo no eixo x, y e z, para que possamos enxergar os objetos da cena.
const options = {
    sphereColor: '#ffea00',//cria uma variável que vai ser usada para controlar a cor da esfera. o valor é uma string com a cor em hexadecimal.
    wireframe: false,//cria uma variável que vai ser usada para controlar se a esfera é exibida em wireframe. precisa existir aqui para o dat.gui conseguir criar o checkbox corretamente.
    speed: 0.01,//cria uma variável que vai ser usada para controlar a velocidade da animação da esfera. o valor é a velocidade da animação.
    angle: 0.2,
    penumbra: 0,
    intensity: 1
};
gui.addColor(options, 'sphereColor').onChange(function(e){//adiciona um controle de cor à interface gráfica do dat.gui. o primeiro parametro é o objeto que contém a variável que vai ser controlada e o segundo parametro é o nome da variável. o onChange é uma função que vai ser chamada quando a cor for alterada.
    sphereMesh.material.color.set(e);//altera a cor da esfera para a cor selecionada na interface gráfica do dat.gui. o e é o valor da cor selecionada.
});

gui.add(options, 'wireframe').onChange(function(e){//adiciona um controle de wireframe à interface gráfica do dat.gui. o primeiro parametro é o objeto que contém a variável que vai ser controlada e o segundo parametro é o nome da variável. o onChange é uma função que vai ser chamada quando a opção for alterada.
    sphereMesh.material.wireframe = e;
});

gui.add(options, 'speed', 0, 1);
gui.add(options, 'angle', 0,1);
gui.add(options, 'penumbra', 0,1);
gui.add(options, 'intensity', 0,1);

let step = 0;//cria uma variável que vai ser usada para controlar a animação da esfera. o valor é 0, que é o ponto inicial da animação.
//let speed = 0.01;//cria uma variável que vai ser usada para controlar a velocidade da animação da esfera. o valor é 0.01, que é a velocidade da animação.

const mousePosition = new THREE.Vector2();//cria um vetor 2d que vai ser usado para armazenar a posição do mouse. o valor é um vetor 2d com x e y iguais a 0.
window.addEventListener('mousemove', function(e){//adiciona um evento de mousemove à janela. o primeiro parametro é o nome do evento e o segundo parametro é a função que vai ser chamada quando o evento for disparado.
    mousePosition.x = (e.clientX / window.innerWidth) * 2 - 1;//altera a posição do mouse no eixo x. o e é o evento que foi disparado, que contém as informações do mouse. o clientX é a posição do mouse no eixo x em relação à janela. o window.innerWidth é a largura da janela. o valor é multiplicado por 2 e subtraído por 1 para que o valor fique entre -1 e 1.
    mousePosition.y = - (e.clientY / window.innerHeight) * 2 + 1;//altera a posição do mouse no eixo y. o e é o evento que foi disparado, que contém as informações do mouse. o clientY é a posição do mouse no eixo y em relação à janela. o window.innerHeight é a altura da janela. o valor é multiplicado por 2 e subtraído por 1 para que o valor fique entre -1 e 1.
});

const raycaster = new THREE.Raycaster();//cria o raycaster, que é usado para detectar colisões entre o mouse e os objetos da cena.
const sphereId = sphereMesh.id;//cria uma variável que vai ser usada para armazenar o id da esfera. o valor é o id da esfera, que é um número único que identifica o objeto na cena.
box2Mesh.name = 'theBox';//define o nome do cubo. o valor é uma string com o nome do objeto na cena.
function animate(time){
    boxMesh.rotation.x = time / 1000;//rotaciona o cubo no eixo x. o valor é a velocidade da rotação.
    boxMesh.rotation.y = time / 1000;//rotaciona o cubo no eixo y. o valor é a velocidade da rotação.
    step += options.speed;//incrementa a variável step com a velocidade da animação.
    sphereMesh.position.y = 10 * Math.abs(Math.sin(step));//altera a posição da esfera no eixo y. o valor é a altura da animação, que é calculada com a função seno. o Math.abs é usado para que a esfera não fique abaixo do plano.
    spotLight.angle = options.angle;
    spotLight.penumbra = options.penumbra;
    spotLight.intensity = options.intensity;
    sLightHelper.update();//atualiza o helper da luz spot, para que possamos enxergar a direção da luz spot.
    raycaster.setFromCamera(mousePosition, camera);//define a posição do raycaster com base na posição do mouse e na posição da câmera. o primeiro parametro é a posição do mouse e o segundo parametro é a posição da câmera.
    const intersects = raycaster.intersectObject(box2Mesh);//intersectObject é um método do raycaster que retorna um array com os objetos que foram intersectados pelo raycaster. o parametro é o objeto que vai ser verificado se foi intersectado pelo raycaster.
    if(intersects.length > 0){//se o raycaster acertar o cubo, aplica a animação nele.
        box2Mesh.rotation.x = time / 1000;
        box2Mesh.rotation.y = time / 1000;
    }
    plane2Mesh.position.set(10, 0, 10);//posiciona o plano no eixo x, y e z, para que possamos enxergar os objetos da cena.
    plane2Mesh.geometry.attributes.position.array[0] = 10 * Math.random();//altera a posição do primeiro vértice do plano no eixo x, para que possamos enxergar os objetos da cena.
    plane2Mesh.geometry.attributes.position.array[1] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.array[2] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.array[lastPointZ] = 10 * Math.random();
    plane2Mesh.geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);//renderiza a cena com a camera. o primeiro parametro é a cena e o segundo parametro é a camera.
}
//existem 3 tipos de iluminação: a iluminação ambiente, a iluminação direcional e a iluminação pontual.
// a iluminação ambiente é a iluminação que vem de todas as direções, ou seja, não tem uma direção específica. ela é usada para iluminar a cena de forma geral.
// a iluminação direcional é a iluminação que vem de uma direção específica, ou seja, tem uma direção específica. ela é usada para iluminar a cena de forma mais realista.
// a iluminação pontual é a iluminação que vem de um ponto específico, ou seja, tem uma posição específica. ela é usada para iluminar a cena de forma mais realista.

renderer.setAnimationLoop(animate);//seta a função de animação para ser chamada a cada frame. o parametro é a função que vai ser chamada a cada frame.
window.addEventListener('resize', function(){//adiciona um evento de resize à janela. o primeiro parametro é o nome do evento e o segundo parametro é a função que vai ser chamada quando o evento for disparado.
    camera.aspect = window.innerWidth / window.innerHeight;//altera a proporção da câmera com base na largura e altura da janela. o valor é a largura da janela dividido pela altura da janela.
    camera.updateProjectionMatrix();//atualiza a matriz de projeção da câmera, para que possamos enxergar os objetos da cena.
    renderer.setSize(window.innerWidth, window.innerHeight);//altera o tamanho do renderizador com base na largura e altura da janela. o valor é a largura da janela e a altura da janela.
});
//dat.gui ajuda a depurar