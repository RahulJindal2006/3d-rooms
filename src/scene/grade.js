// The engineering room was lit with a blue-violet night light, which is baked into its pictures: the ground around
// it, the sofa and the shadows on the floor all lean violet or mauve. This takes that cast out as the room is drawn.
// Wherever there is more blue than green (which is what makes a colour violet, mauve or pink-grey), the blue is
// brought down to the green: those parts turn plain grey or the brown of the wood under them, and the rug, the
// plants and the lit shelves, which have no such excess, are left exactly as they were.
export function grade(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      {
        float excess = clamp( ( diffuseColor.b - diffuseColor.g ) / ( diffuseColor.b + 0.0005 ), 0.0, 1.0 );
        diffuseColor.b = mix( diffuseColor.b, diffuseColor.g, smoothstep( 0.0, 0.12, excess ) );
      }`,
    )
  }
  material.customProgramCacheKey = () => 'graded'
  return material
}
