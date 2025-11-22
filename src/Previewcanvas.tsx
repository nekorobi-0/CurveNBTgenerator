// src/PreviewCanvas.tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Preload } from '@react-three/drei';
import { Suspense } from 'react';
import { DrawAbleFunction } from './func/DrawableFunction'
export const PreviewCanvas: React.FC<{ funcs: Record<string, DrawAbleFunction> }> = ({ funcs }) => {
    return (
        <div className='w-2/3 h-full'>
            <Canvas
                shadows
                dpr={[1, 2]}
                camera={{ position: [0, 0, 5], fov: 50 }}
            >
                <color attach="background" args={['#111']} />
                <hemisphereLight intensity={0.6} />
                <directionalLight
                    castShadow
                    position={[10, 10, 5]}
                    intensity={0.8}
                    shadow-mapSize-width={1024}
                    shadow-mapSize-height={1024}
                />

                <Suspense fallback={null}>
                    {
                        Object.entries(funcs).map(([uuid, func]) => (
                            func.render()
                        ))
                    }
                </Suspense>

                <OrbitControls
                    enableZoom
                    enablePan
                    minDistance={1}
                    maxDistance={1000}
                />
                <Preload all />
            </Canvas>
        </div>
    );
};