
import DerivativeFunction from "./DerivativeFunction";

export type ParametricFunction = (t: number) => number
export type TransformFunction = (f: ParametricFunction, g: ParametricFunction, ...args: any[]) => [ParametricFunction, ParametricFunction];

export function RotateFunction(f: ParametricFunction, g: ParametricFunction, rad: number): [ParametricFunction, ParametricFunction] {
    let cos = Math.cos(rad);
    let sin = Math.sin(rad);
    let newF: ParametricFunction = (t) => f(t) * cos - g(t) * sin;
    let newG: ParametricFunction = (t) => f(t) * sin + g(t) * cos;
    return [newF, newG];
}

export function TranslateFunction(f: ParametricFunction, g: ParametricFunction, dx: number, dy: number): [ParametricFunction, ParametricFunction] {
    let newF: ParametricFunction = (t) => f(t) + dx;
    let newG: ParametricFunction = (t) => g(t) + dy;
    return [newF, newG];
}

export function ScaleFunction(f: ParametricFunction, g: ParametricFunction, sx: number, sy: number): [ParametricFunction, ParametricFunction] {
    let newF: ParametricFunction = (t) => f(t) * sx;
    let newG: ParametricFunction = (t) => g(t) * sy;
    return [newF, newG];
}

export function MirrorFunction(f: ParametricFunction, g: ParametricFunction, mirror: null | 'x' | 'y'): [ParametricFunction, ParametricFunction] {
    if (mirror == null) {
        return [f, g]
    }
    let newF: ParametricFunction;
    let newG: ParametricFunction;
    if (mirror === 'x') {
        newF = (t) => f(t);
        newG = (t) => -g(t);
    } else {
        newF = (t) => -f(t);
        newG = (t) => g(t);
    }
    return [newF, newG];
}

export function DerivativeWrapper<TArgs extends any[]>(
    func: (f: ParametricFunction, g: ParametricFunction, ...args: TArgs) => [ParametricFunction, ParametricFunction],
    [f, g]: [DerivativeFunction, DerivativeFunction],
    ...args: TArgs
): [DerivativeFunction, DerivativeFunction] {
    let [newF, newG] = func(f.func, g.func, ...args);
    return [
        new DerivativeFunction(newF, f.n_differentiable),
        new DerivativeFunction(newG, g.n_differentiable)
    ];
}