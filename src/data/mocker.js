const mockData = {

    users: [
        {id: "1", name: "Tom"},
        {id: "2", name: "Elon Musk"},
        {id: "3", name: "Bill Gates"},
        {id: "4", name: "Steve Jobs"},
    ],

    salons: [
        { id: "1", name: "Général", members: ["1", "2"] },
        { id: "2", name: "Projets", members: ["1", "3"] },
        { id: "3", name: "Random", members: ["1"] },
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
        {id: 1, userId1: "1", userId2: "2", messages: [
            {id: 1, userId: "2", content: "Salut Tom", date: "10:15"},
            {id: 2, userId: "1", content: "Yo Elon, ça va ?", date: "10:16"},
        ]},
        {id: 2, userId1: "1", userId2: "3", messages: [
            {id: 3, userId: "3", content: "Hey Tom", date: "09:30"},
        ]},
        {id: 3, userId1: "1", userId2: "4", messages: []},
    ],
}

export default mockData;