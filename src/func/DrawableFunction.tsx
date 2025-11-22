import { type JSX } from "react"
import DerivativeFunction from "./DerivativeFunction"
import type { ParametricFunction } from "./Function"
import type { GraphManager } from "../graph/Manager"
import { Line } from "@react-three/drei"
import { slicedUUID } from "../slicedUUID";
import Vec2D from "./Vec2D"
export class DrawAbleFunction {
    xFunc: DerivativeFunction
    yFunc: DerivativeFunction
    graphManager: GraphManager
    uuid: string
    range: [number, number]
    type: string
    sideline: number | null
    color: string
    rendersize: number
    constructor(x: DerivativeFunction, y: DerivativeFunction, range: [number, number],
        graphManager: GraphManager, type: string, sideline: number | null = null, uuid?: string) {
        this.xFunc = x
        this.yFunc = y
        this.graphManager = graphManager
        this.uuid = uuid ?? slicedUUID();
        this.range = range;
        this.type = type;
        this.sideline = sideline
        this.color = "red"
        this.rendersize = 5
    }
    private mapper<TArgs>(n_points: number, func: (t: number) => TArgs, range: null | [number, number] = null): TArgs[] {
        range = range ?? this.range
        return Array.from({ length: n_points }, (_, i) => {
            let t = range[0] + (range[1] - range[0]) * (i / (n_points - 1))
            return func(t)
        })
    }
    getXY(t: number): Vec2D {
        return new Vec2D(this.xFunc.func(t), this.yFunc.func(t))
    }
    getXYs(n_points: number = 300, range: null | [number, number] = null): Vec2D[] {
        return this.mapper(n_points, this.getXY.bind(this), range)
    }
    getPairDerivativeFunc(n_derivative: number = 1) {
        return (t: number) => { return new Vec2D(this.xFunc.getDerivativeFunc(n_derivative)(t), this.yFunc.getDerivativeFunc(n_derivative)(t)) }
    }
    getCurvatureFunction(): ParametricFunction {
        let d = this.getPairDerivativeFunc()
        let dd = this.getPairDerivativeFunc(2)
        return (t) => ((d(t).det(dd(t))) / ((d(t).length()) ** (3 / 2)))
    }
    getLength(n_points: number = 300, range: null | [number, number] = null): number {//Overrideして高速化可能
        let length = 0
        let points = this.getXYs(n_points, range)
        for (let i = 1; i < points.length; i++) {
            length += points[i].sub(points[i - 1]).length()
        }
        return length
    }
    getTfromLength(n_points: number = 300, length: number, startT: number, direction: boolean) {
        let currentLength = 0
        const points = this.getXYs(n_points, [startT, direction ? this.range[0] : this.range[1]])

        for (let i = 1; i < points.length; i++) {
            currentLength += points[i].sub(points[i - 1]).length()
            if (currentLength > length) {
                return startT + (direction ? -1 : 1) * (i / (n_points - 1)) * (direction ? startT - this.range[0] : this.range[1] - startT)
            }
        }

        return null
    }
    getNormalizedNormal(t: number): Vec2D {
        return this.getPairDerivativeFunc()(t).normalize().rotate(Math.PI / 2)
    }
    getSidelineOffset(t: number): Vec2D | null {
        let normal = this.getNormalizedNormal(t)
        if (this.sideline == null) {
            return null
        }
        return normal.mulscl(this.sideline)
    }
    getSidelineOffsets(n_points: number = 300): Vec2D[] | null {
        if (this.sideline == null) {
            return null
        }
        return this.mapper(n_points, this.getSidelineOffset.bind(this)) as Vec2D[]
    }
    render(): JSX.Element {
        let positions: Vec2D[] = []
        positions = this.getXYs(300)
        let sidepositions: [number, number][] = []
        let invsidepositions: [number, number][] = []
        if (this.sideline != null) {
            let offsets = this.getSidelineOffsets() as Vec2D[]
            sidepositions = positions.map((value: Vec2D, t: number) => {
                return value.add(offsets[t]).convert()
            })
            invsidepositions = positions.map((value: Vec2D, t: number) => {
                return value.sub(offsets[t]).convert()
            })
        }
        let positionsconverted = positions.map((v) => v.convert())
        return (
            <group key={this.uuid}>
                <Line
                    points={positionsconverted}
                    color={this.color}
                    lineWidth={this.rendersize}
                    key={this.uuid + "M"}
                >
                </Line>

                {this.sideline &&
                    <>
                        <Line
                            points={sidepositions}
                            color={this.color}
                            lineWidth={this.rendersize}
                            key={this.uuid + "L"}
                            dashed={true}
                        >
                        </Line>
                        <Line
                            points={invsidepositions}
                            color={this.color}
                            lineWidth={this.rendersize}
                            key={this.uuid + "R"}
                            dashed={true}
                        >
                        </Line>
                    </>
                }
            </group>
        )
    }
}