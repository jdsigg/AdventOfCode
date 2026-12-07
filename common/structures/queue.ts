class QueueNode<T> {
    value: T;
    next: QueueNode<T> | null = null;

    constructor(value: T) {
        this.value = value;
    }
}

export class Queue<T> {
    private head: QueueNode<T> | null = null;
    private tail: QueueNode<T> | null = null;
    private _size: number = 0;

    /**
     * Adds an element to the back of the queue.
     */
    enqueue(value: T): void {
        const newNode = new QueueNode(value);

        if (!this.tail) {
            this.head = newNode;
            this.tail = newNode;
        } else {
            this.tail.next = newNode;
            this.tail = newNode;
        }

        this._size++;
    }

    /**
     * Removes and returns the element at the front of the queue.
     * 
     * Returns undefined if the queue is empty.
     */
    dequeue(): T | undefined {
        if (!this.head) {
            return undefined;
        }

        const value = this.head.value;
        this.head = this.head.next;
        this._size--;

        if (this._size === 0) {
            this.tail = null;
        }

        return value;
    }

    /**
     * Returns the front element without removing it.
     */
    peek(): T | undefined {
        return this.head?.value;
    }

    /**
     * Checks if the queue has no elements.
     */
    isEmpty(): boolean {
        return this._size === 0;
    }

    /**
     * Returns the total number of items in the queue.
     */
    get size(): number {
        return this._size;
    }

    /**
     * Clears all items from the queue.
     */
    clear(): void {
        this.head = null;
        this.tail = null;
        this._size = 0;
    }
}