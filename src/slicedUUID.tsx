import { v4 as uuidv4 } from 'uuid';
export function slicedUUID() {
    return uuidv4().slice(0, 6)
}