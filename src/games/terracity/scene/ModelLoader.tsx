import { Component, Suspense, useMemo, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_DECODER_PATH } from '../assets/modelsManifest';

interface ModelAssetLoaderProps {
  url: string | null;
  targetSize: number;
  fallback: ReactNode;
}

class SilentModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  public state = { hasError: false };
  public static getDerivedStateFromError() {
    return { hasError: true };
  }
  public componentDidUpdate(prevProps: { children: ReactNode }) {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  public render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function NormalizedGltf({ url, targetSize }: { url: string; targetSize: number }) {
  const gltf = useGLTF(url, DRACO_DECODER_PATH);

  const normalized = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;
    root.scale.setScalar(scale);

    // Recentrage X/Z et pose précise au sol (y = 0)
    root.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return root;
  }, [gltf.scene, targetSize]);

  return <primitive object={normalized} />;
}

/**
 * Chargeur universel de modèles `.glb` avec support Draco et auto-normalisation.
 * Si `url` est null ou si le chargement échoue, affiche silencieusement le fallback PBR procédural.
 */
export function ModelAssetLoader({ url, targetSize, fallback }: ModelAssetLoaderProps) {
  if (!url) return <>{fallback}</>;
  return (
    <SilentModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <NormalizedGltf url={url} targetSize={targetSize} />
      </Suspense>
    </SilentModelErrorBoundary>
  );
}
