export const GRAPHICS_MODES = ['Battery Saver', 'Performance', 'Balanced', 'High', 'Ultra'];
export const SCENE_OBJECTS = [
    'sphere',
    'dna',
    'torus',
    'galaxy',
    'cube',
    'neural',
    'atom',
    'wave',
    'liquid',
    'blackhole',
    'solar',
    'planet',
    'tesseract', 'mobius', 'magnetic', 'rings', 'fractal', 'reactor', 'tornado', 'cluster', 'world', 'gravity',
];
export const CLASSIC_OBJECTS = SCENE_OBJECTS.slice(0, 12);
export const THEMES = [
    'cyber-blue',
    'quantum-violet',
    'matrix-green',
    'solar-flare',
    'blood-moon',
    'arctic-core',
    'titanium-silver',
    'andromeda',
    'black-diamond',
    'aurora',
    'neon-tokyo', 'cosmic-gold', 'deep-ocean', 'infrared', 'ghost-white',
];
export const CLASSIC_THEMES = THEMES.slice(0, 10);
export const ENVIRONMENTS = ['Deep Space', 'Quantum Realm', 'Neon Grid', 'Crystal Dimension', 'Digital Ocean', 'Cosmic Nebula', 'Particle Storm', 'Abstract Cyber City', 'Particle Universe', 'Magnetic Field', 'Solar System', 'Deep Cosmic Space', 'Liquid Crystal Universe', 'Neon Metropolis', 'Quantum Laboratory', 'Cosmic Storm', 'Digital Aurora', 'Holographic Grid', 'Floating Crystal Islands', 'Magnetic Energy Field', 'Abstract Mirror Dimension', 'Bioluminescent Ocean', 'Interstellar Nebula'];
export const MATERIALS = ['Original', 'Chrome', 'Glass', 'Liquid Metal', 'Hologram', 'Crystal', 'Matte', 'Neon', 'Gold', 'Iridescent', 'Wireframe', 'Titanium', 'Brushed Metal', 'Silver', 'Polished Metal', 'Plasma', 'Carbon Fiber', 'Water'];
export function sceneObjectLabel(object) {
    const labels = {
        sphere: 'Quantum Energy Sphere',
        dna: 'DNA Double Helix',
        torus: 'Quantum Torus',
        galaxy: 'Particle Galaxy',
        cube: 'Crystal Cube',
        neural: 'Neural Network',
        atom: 'Atomic Structure',
        wave: 'Animated Wave Surface',
        liquid: 'Liquid Metal Sphere',
        blackhole: 'Black Hole Visualization',
        solar: 'Solar System',
        planet: 'Holographic Planet',
        world: 'Ocean Planet',
        gravity: 'Binary Gravity',
        tesseract: 'Tesseract Projection',
        mobius: 'Möbius Strip',
        magnetic: 'Magnetic Field',
        rings: 'Quantum Rings',
        fractal: 'Fractal Structure',
        reactor: 'Energy Reactor',
        tornado: 'Particle Tornado',
        cluster: 'Crystal Cluster',
    };
    return labels[object];
}
