import type { ParametricFunction } from "./Function"
import DerivativeFunction from "./DerivativeFunction"
import { sign } from 'mathjs'
import { cache } from "react"

export default class IntegratedDerivativeFunction extends DerivativeFunction {
    integral_cache: Map<number, number>
    epsilon: number
    func2integrate: ParametricFunction
    constructor(func2integrate: ParametricFunction, n_differentiable = 200, epsilon = 1e-5) {//func2integrateの原始関数のK,Vマップを作ってキャッシュすることで高速化
        super(null, n_differentiable)
        this.func = this.integrateFunction
        this.integral_cache = new Map()
        this.integral_cache.set(0, 0)
        this.func2integrate = func2integrate
        this.epsilon = epsilon
    }
    integrateFunction(t: number): number {
        // 離散キー
        const _t = Math.floor(t / this.epsilon)
        const h = this.epsilon
        let total: number
        let currentT: number
        let f1: number
        let direction: number

        // キャッシュ済みならそこまでの積分を基点に使う
        if (this.integral_cache.has(_t)) {
            total = this.integral_cache.get(_t)!
            currentT = _t
            f1 = this.func2integrate(currentT * h)
            direction = t >= _t ? 1 : -1
        } else {
            // キャッシュの範囲探索
            const [[leftT, leftVal], [rightT, rightVal]] = this.searchCache(_t)
            const fromT = leftT
            const toIntT = _t
            direction = toIntT > fromT ? 1 : -1

            total = leftVal
            currentT = fromT
            f1 = this.func2integrate(currentT * h)

            // Simpson積分（整数ステップ）
            while ((direction > 0 && currentT + direction <= toIntT) ||
                (direction < 0 && currentT + direction >= toIntT)) {

                const nextT = currentT + direction
                const midX = (currentT + 0.5 * direction) * h
                const nextX = nextT * h

                const f2 = this.func2integrate(midX)
                const f3 = this.func2integrate(nextX)

                const simpson = (h / 6) * (f1 + 4 * f2 + f3)
                total += direction * simpson

                this.integral_cache.set(nextT, total)

                currentT = nextT
                f1 = f3
            }

            // 結果をキャッシュ
            this.integral_cache.set(_t, total)
        }

        // ===== 端数補正 =====
        const toT = t / this.epsilon
        const frac = toT - currentT

        if (Math.abs(frac) > 1e-12) {
            const x1 = currentT * h
            const x2 = (currentT + frac / 2) * h
            const x3 = toT * h

            const f2 = this.func2integrate(x2)
            const f3 = this.func2integrate(x3)

            const simpson = (h * Math.abs(frac) / 6) * (f1 + 4 * f2 + f3)
            total += Math.sign(frac) * simpson
        }

        return total
    }


    private searchCache(x: number): [[number, number], [number, number]] {
        if (this.integral_cache.has(x)) return [[x, this.integral_cache.get(x)!], [x, this.integral_cache.get(x)!]]
        const keys = Array.from(this.integral_cache.keys())
        let left = -Infinity, right = Infinity
        for (let k of keys) {
            if (x > k && k > left) left = k
            if (x < k && k < right) right = k
        }
        if (left === -Infinity || right === Infinity) return [[0, 0], [0, 0]]
        return [[left, this.integral_cache.get(left)!], [right, this.integral_cache.get(right)!]]
    }
    override getDerivativeFunc(n_derivative = 1, epsilon = 1e-5): ParametricFunction {
        if (n_derivative === 1) return this.func2integrate
        const tmp = this.func
        try {
            this.func = this.func2integrate
            return super.getDerivativeFunc(n_derivative - 1, epsilon)
        } finally {
            this.func = tmp
        }
    }

}