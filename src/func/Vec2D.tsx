

export default class Vec2D {
    x: number
    y: number
    constructor(x: number, y: number) {
        this.x = x
        this.y = y
    }
    rotate(rad: number) {
        let [c, s] = [Math.cos(rad), Math.sin(rad)]
        return new Vec2D(
            this.x * c - this.y * s,
            this.x * s + this.y * c
        )
    }
    length() {
        return Math.sqrt(this.length2())
    }
    length2() {
        return this.x ** 2 + this.y ** 2
    }
    sub(other: Vec2D) {
        return this.add(other.mulscl(-1))
    }
    add(other: Vec2D) {
        return new Vec2D(this.x + other.x, this.y + other.y)
    }
    mulscl(n: number) {
        return new Vec2D(this.x * n, this.y * n)
    }
    div(n: number) {
        return this.mulscl(1 / n)
    }
    dot(other: Vec2D) {
        return this.x * other.x + this.y * other.y
    }
    det(other: Vec2D) {
        return this.x * other.y - this.y * other.x
    }
    hadamard(other: Vec2D) {
        return new Vec2D(this.x * other.x, this.y * other.y)
    }
    convert(): [number, number] {
        return [this.x, this.y]
    }
    normalize() {
        return this.div(this.length())
    }
    getAng() {
        return Math.atan2(this.y, this.x)
    }
}