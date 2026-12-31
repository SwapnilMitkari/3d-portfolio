// Can this device draw 3D? A quick test, cleaned up straight away.
const canDraw3d = () => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
};

export default canDraw3d;
