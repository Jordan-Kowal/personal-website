<script lang="ts">
  import { T } from "@threlte/core";
  import { buildHomestead } from "./homestead";

  const { solid, glow } = buildHomestead();
</script>

<T.Mesh geometry={solid} castShadow receiveShadow>
  <T.MeshStandardMaterial vertexColors flatShading roughness={0.9} />
</T.Mesh>
<!-- Windows and lanterns are unlit: they keep their full brightness on the shaded side. -->
<T.Mesh geometry={glow}>
  <T.MeshBasicMaterial vertexColors toneMapped={false} />
</T.Mesh>
