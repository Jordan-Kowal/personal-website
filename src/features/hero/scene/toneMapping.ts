import { ShaderChunk } from "three";

// 0 is AgX, soft and greyed. 1 is Neutral, the palette's own saturated colours.
const VIVIDNESS = 0.5;

const STUB = "vec3 CustomToneMapping( vec3 color ) { return color; }";

/** Makes `CustomToneMapping` a blend of AgX and Neutral. Call it before the first material compiles. */
export const installToneMapping = () => {
  ShaderChunk.tonemapping_pars_fragment =
    ShaderChunk.tonemapping_pars_fragment.replace(
      STUB,
      `vec3 CustomToneMapping( vec3 color ) {
	return mix( AgXToneMapping( color ), NeutralToneMapping( color ), ${VIVIDNESS.toFixed(2)} );
}`,
    );
};
