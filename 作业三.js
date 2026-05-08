// 1. 地图初始化（河北水利电力学院 + 高德卫星影像底图）
const map = new ol.Map({
    target: 'map',
    layers: [
        new ol.layer.Tile({
            source: new ol.source.XYZ({
                url: 'https://webst0{1-4}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
            })
        })
    ],
    view: new ol.View({
        center: ol.proj.fromLonLat([116.8051, 38.2954]), // 学校中心坐标
        zoom: 16,
        minZoom: 14,
        maxZoom: 19
    })
});

// 2. 实时坐标显示
const coordInfo = document.getElementById('coord-info');
map.on('pointermove', evt => {
    const c = ol.proj.transform(evt.coordinate, 'EPSG:3857', 'EPSG:4326');
    coordInfo.innerText = `经度: ${c[0].toFixed(4)}, 纬度: ${c[1].toFixed(4)}`;
});

// 3. POI标记点图层（红色图标+弹窗）
const poiSource = new ol.source.Vector();
const poiLayer = new ol.layer.Vector({
    source: poiSource,
    style: new ol.style.Style({
        image: new ol.style.Icon({
            src: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
            scale: 0.05
        })
    })
});
map.addLayer(poiLayer);

// 4. 校内POI精准坐标（适配卫星影像位置）
const pois = [
    {name:'南门', lon:116.8042, lat:38.2933},
    {name:'图书馆', lon:116.8042, lat:38.2958},
    {name:'第一食堂', lon:116.8042, lat:38.2965},
    {name:'第三食堂', lon:116.8016, lat:38.2963},
    {name:'三号宿舍楼', lon:116.8033, lat:38.2968},
    {name:'快递站', lon:116.8005, lat:38.2965},
    {name:'西门', lon:116.8002, lat:38.2961}
];
pois.forEach(p => {
    const feature = new ol.Feature({
        geometry: new ol.geom.Point(ol.proj.fromLonLat([p.lon, p.lat])),
        name: p.name
    });
    poiSource.addFeature(feature);
});

// 5. 点击标记点显示名称弹窗
const popup = new ol.Overlay({
    element: document.getElementById('popup'),
    autoPan: true
});
map.addOverlay(popup);
map.on('click', evt => {
    const f = map.forEachFeatureAtPixel(evt.pixel, f => f);
    if (f) {
        popup.setPosition(evt.coordinate);
        document.getElementById('popup-content').innerText = f.get('name');
    } else {
        popup.setPosition(undefined);
    }
});

// 6. 点击POI列表跳转放大函数
function goToPOI(lon, lat) {
    map.getView().animate({
        center: ol.proj.fromLonLat([lon, lat]),
        zoom: 17,
        duration: 800
    });
}

// 7. 距离量测/绘制/清除功能
let draw, measure;
const drawSource = new ol.source.Vector();
map.addLayer(new ol.layer.Vector({source: drawSource}));

// 距离量测按钮
document.getElementById('btn-measure').onclick = () => {
    if (draw) map.removeInteraction(draw);
    measure = new ol.interaction.Draw({
        source: drawSource,
        type: 'LineString'
    });
    map.addInteraction(measure);
    alert('已开启距离量测，在地图点击画线，双击结束');
    measure.on('drawend', e => {
        const len = ol.sphere.getLength(e.feature.getGeometry());
        alert('距离约：' + len.toFixed(2) + ' 米');
        map.removeInteraction(measure);
    });
};

// 绘制导航路径按钮
document.getElementById('btn-draw-path').onclick = () => {
    if (measure) map.removeInteraction(measure);
    draw = new ol.interaction.Draw({
        source: drawSource,
        type: 'LineString'
    });
    map.addInteraction(draw);
    alert('已开启路径绘制，双击结束');
};

// 清除绘制按钮
document.getElementById('btn-clear').onclick = () => {
    drawSource.clear();
    if (draw) map.removeInteraction(draw);
    if (measure) map.removeInteraction(measure);
    popup.setPosition(undefined);
};
// 【新增】一键退出绘制模式
function exitDraw() {
    if (drawInteraction) {
        map.removeInteraction(drawInteraction);
        drawInteraction = null;
    }
}
