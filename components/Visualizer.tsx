// 旧 `Visualizer.tsx` の互換 re-export
// 実体は components/visualizer/Visualizer.tsx に分割した
// 粒子計算 (spawn/update/draw + 定数) は lib/viz/particles.ts、raf ループは useFogAnimation hook

export { default } from './visualizer/Visualizer'
