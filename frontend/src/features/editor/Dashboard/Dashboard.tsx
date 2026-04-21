interface GameElement {
    id: string;
    type: "token" | "card" | "board"
}

interface Token extends GameElement {
    image: string;
}

const NODES = [{id: 1, entity: {id: 1, type: "token", name: "Token 1"}}]

const Dashboard = () => {
    return <div></div>
}

export default Dashboard