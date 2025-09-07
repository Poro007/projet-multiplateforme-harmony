/**
 * Simulation de Data pour le front, en attendant la partie back.
 * @type {{users: [{id: string, name: string, password: string},{id: string, name: string, password: string},{id: string, name: string, password: string},{id: string, name: string, password: string}], salons: [{id: string, name: string, members: string[]},{id: string, name: string, members: string[]},{id: string, name: string, members: string[]}], messagesSalons: {"1": [{id: number, userId: string, content: string, date: string},{id: number, userId: string, content: string, date: string}], "2": [{id: number, userId: string, content: string, date: string}], "3": *[]}, dm: [{id: number, userId1: string, userId2: string, messages: [{id: number, userId: string, content: string, date: string},{id: number, userId: string, content: string, date: string}]},{id: number, userId1: string, userId2: string, messages: [{id: number, userId: string, content: string, date: string}]},{id: number, userId1: string, userId2: string, messages: *[]}]}}
 */
const mockData = {

    users: [
        {id: "1", name: "Tom", password: "123456"},
        {id: "2", name: "Elon Musk", password: "tesla123"},
        {id: "3", name: "Bill Gates", password: "apple123"},
        {id: "4", name: "Steve Jobs", password: "apple123"},
    ],

    salons: [
        {id: "1", name: "Général", members: ["1", "2"]},
        {id: "2", name: "Projets", members: ["1", "3"]},
        {id: "3", name: "Random", members: ["1"]},
    ],

    //les id principal sont les id des salons, comme ca on peut facilement récupérer les messages d'un salon
    messagesSalons: {
        "1": [
            {id: 1, userId: "2", content: "Salut Tom", date: "10:15"},
            {id: 2, userId: "1", content: "Yo Elon, ça va ?", date: "10:16"},
        ],
        "2": [
            {id: 3, userId: "3", content: "Hey Tom", date: "09:30"},
        ],
        "3": [],
    },

    dm: [
        // id = #dm, userId1 = user 1, userId2 = user 2, messages
        {
            id: 1, userId1: "1", userId2: "2", messages: [
                {id: 1, userId: "2", content: "Salut Tom", date: "10:15"},
                {id: 2, userId: "1", content: "Yo Elon, ça va ?", date: "10:16"},
            ]
        },
        {
            id: 2, userId1: "1", userId2: "3", messages: [
                {id: 3, userId: "3", content: "Hey Tom", date: "09:30"},
            ]
        },
        {id: 3, userId1: "1", userId2: "4", messages: []},
    ],
}

export default mockData;