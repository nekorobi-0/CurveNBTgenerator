import DerivativeFunction from "./DerivativeFunction"
const FunctionTypes = ['circle', 'line', 'clothoid'] as const;
export type FunctionType = typeof FunctionTypes[number];
export default function FunctionBuilder(type: FunctionType): [DerivativeFunction, DerivativeFunction] {
    let xFunc: DerivativeFunction;
    let yFunc: DerivativeFunction;
    switch (type) {
        case 'circle':
            xFunc = new DerivativeFunction((t) => Math.cos(t));
            yFunc = new DerivativeFunction((t) => Math.sin(t));
            break;
        case 'line':
            xFunc = new DerivativeFunction((t) => t);
            yFunc = new DerivativeFunction((t) => 0);
            break;
        case 'clothoid':
            xFunc = new DerivativeFunction((t) => t);
            yFunc = new DerivativeFunction((t) => Math.sin(t));
            break;
    }
    return [xFunc, yFunc];
}