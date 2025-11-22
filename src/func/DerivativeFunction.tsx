import type { ParametricFunction } from "./Function"
export default class DerivativeFunction {
    func: ParametricFunction
    n_differentiable: number
    constructor(func: ParametricFunction | null, n_differentiable = 200) {
        if (func === null) func = (t) => 0
        this.func = func
        this.n_differentiable = n_differentiable
    }
    getDerivativeFunc(n_derivative: number = 1, epsilon: number = 1e-5): ParametricFunction {
        let derivative_target: ParametricFunction
        if (n_derivative == 1) {
            derivative_target = this.func
        } else {
            derivative_target = this.getDerivativeFunc(n_derivative - 1, epsilon)
        }
        return (t) => (derivative_target(t + epsilon) - derivative_target(t - epsilon)) / (2 * epsilon)

    }
}