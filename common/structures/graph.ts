import { Multimap } from "./multimap.ts";

export class Node<T> {
    public readonly id: string;
    public value: T;

    constructor(id: string, value: T) {
        this.id = id;
        this.value = value;
    }
};

export class Edge<T> {
    public readonly from: Node<T>;
    public readonly to: Node<T>;
    public readonly weight: number = 1;
    public readonly id: string;

    constructor(from: Node<T>, to: Node<T>, weight: number = 1) {
        this.from = from;
        this.to = to;
        this.weight = weight;
        this.id = `${from.id}|${to.id}`;
    }
}

export class Graph<T> {
    public nodes: Map<string, Node<T>> = new Map();
    public edges: Map<string, Edge<T>> = new Map();
    public adjacencyList: Multimap<string, string> = new Multimap();
    public isDirected: boolean;

    constructor(directed: boolean = true) {
        this.isDirected = directed;
    }

    /**
     * Add a node to the graph.
     */
    addNode(node: Node<T>): void {
        if (!this.nodes.has(node.id)) {
            this.nodes.set(node.id, node);
        }
    }

    /**
     * Adds an edge (and its weight) to the graph.
     * Auto-adds missing endpoint nodes.
     */
    addEdge(edge: Edge<T>): void {
        this.addNode(edge.from);
        this.addNode(edge.to);

        this.edges.set(edge.id, edge);
        this.adjacencyList.add(edge.from.id, edge.to.id);

        if (!this.isDirected) {
            // For undirected graphs, register back-edge mapping in adjacency list
            this.adjacencyList.add(edge.to.id, edge.from.id);
        }
    }

    /**
     * Get the weight between two node IDs.
     * Returns undefined if no direct edge exists.
     */
    getWeight(fromId: string, toId: string): number | undefined {
        const edgeId = `${fromId}|${toId}`;
        const edge = this.edges.get(edgeId);

        if (edge) {
            return edge.weight;
        }

        // If undirected, check the reverse direction
        if (!this.isDirected) {
            const reverseEdgeId = `${toId}|${fromId}`;
            return this.edges.get(reverseEdgeId)?.weight;
        }

        return undefined;
    }

    /**
     * Purges all references to this node and its associated edges.
     */
    deleteNode(node: Node<T>): void {
        if (!this.nodes.has(node.id)) {
            return;
        }

        this.nodes.delete(node.id);

        // Remove all edges connected to this node from this.edges
        for (const [edgeId, edge] of this.edges.entries()) {
            if (edge.from.id === node.id || edge.to.id === node.id) {
                this.edges.delete(edgeId);
            }
        }

        // Clean up adjacency list references
        const neighbors = this.adjacencyList.get(node.id);
        if (neighbors) {
            for (const neighborId of neighbors) {
                this.adjacencyList.deleteEntry(neighborId, node.id);
            }
        }
        this.adjacencyList.deleteKey(node.id);
    }

    getNeighbors(node: Node<T>): Node<T>[] {
        const neighborIds = this.adjacencyList.get(node.id);
        if (!neighborIds) {
            return [];
        }
        
        return [...neighborIds].map(id => this.nodes.get(id)!);
    }
}