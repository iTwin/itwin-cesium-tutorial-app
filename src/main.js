import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./style.css";

const ionToken = import.meta.env.VITE_ION_TOKEN;
const itwinShareKey = import.meta.env.VITE_ITWIN_SHARE_KEY;

const main = async () => {

  Cesium.Ion.defaultAccessToken = ionToken;
  Cesium.ITwinPlatform.defaultShareKey = itwinShareKey;
  
  const viewer = new Cesium.Viewer("cesiumContainer", {
    terrain: Cesium.Terrain.fromWorldTerrain(),
  });

  // Set the time for consistent lighting
  viewer.clock.currentTime = Cesium.JulianDate.fromDate(new Date(Date.UTC(2025, 7, 1, 7, 0, 0)));
  viewer.clock.shouldAnimate = false;

  // Load the reality model context from Cesium ion
  const railContextResource = await Cesium.IonResource.fromAssetId(3575629, {
    accessToken: CESIUM_ASSET_TOKEN // This asset is not located in the users Cesium ion account, so we need to provide a different token
  });
  const railContextTileset = await Cesium.Cesium3DTileset.fromUrl(railContextResource);

  viewer.scene.primitives.add(railContextTileset);

  // Zoom to the context
  viewer.zoomTo(railContextTileset);

  // Load a GeoJSON file with positions defining the reality model footprint
  const railContextBoundaryResource = await Cesium.IonResource.fromAssetId(3575638, {
    accessToken: CESIUM_ASSET_TOKEN // This asset is not located in the users Cesium ion account, so we need to provide a different token
  });

  const railContextBoundaryDataSource = await Cesium.GeoJsonDataSource.load(railContextBoundaryResource);
  
  let footprint = railContextBoundaryDataSource.entities.values.find((entity) =>
    Cesium.defined(entity.polygon),
  );

  // Add a clipping region based on the loaded reality model footprint
  const positions = footprint.polygon.hierarchy.getValue().positions;
  
  const clippingPolygons = new Cesium.ClippingPolygonCollection({
    polygons: [
      new Cesium.ClippingPolygon({
        positions: positions,
      }),
    ],
  });

  viewer.scene.globe.clippingPolygons = clippingPolygons;

  const railDesignOptionA = await Cesium.ITwinData.createTilesetFromIModelId({ iModelId: "95557bd9-0eb4-4fcd-a4aa-963bcb376fa8" });
  viewer.scene.primitives.add(railDesignOptionA);

};

main().catch(console.error);
