import { IFlight } from './iflight-tab';
export interface Seat {
    row: number;
    col: string;
    price: number;
    isBooked: boolean;
    isExit: boolean;
    selected?: boolean;
}
export const MOCK_SEATS: Seat[] = [
    { row: 1, col: 'A', price: 50, isBooked: false, isExit: false },
    { row: 1, col: 'B', price: 50, isBooked: true, isExit: false },
    { row: 1, col: 'C', price: 50, isBooked: false, isExit: false },
    { row: 1, col: 'D', price: 50, isBooked: false, isExit: false },
    { row: 1, col: 'E', price: 50, isBooked: false, isExit: false },
    { row: 1, col: 'F', price: 50, isBooked: true, isExit: false },
    { row: 2, col: 'A', price: 40, isBooked: false, isExit: false },
    { row: 2, col: 'B', price: 40, isBooked: false, isExit: false },
    { row: 2, col: 'C', price: 40, isBooked: false, isExit: false },
    { row: 2, col: 'D', price: 40, isBooked: true, isExit: false },
    { row: 2, col: 'E', price: 40, isBooked: false, isExit: false },
    { row: 2, col: 'F', price: 40, isBooked: false, isExit: false },
    { row: 4, col: 'A', price: 60, isBooked: false, isExit: true },
    { row: 4, col: 'B', price: 60, isBooked: false, isExit: true },
    { row: 4, col: 'C', price: 60, isBooked: false, isExit: true },
    { row: 4, col: 'D', price: 60, isBooked: false, isExit: true },
    { row: 4, col: 'E', price: 60, isBooked: false, isExit: true },
    { row: 4, col: 'F', price: 60, isBooked: false, isExit: true },
];
export const MOCK_FLIGHT_DATA = {
    baseFare: 480,
    taxes: 140,
    platformFee: 5,
    discount: 30,
};
export const MOCK_FLIGHT: IFlight = {
    airline: {
        name: 'Saudia',
        code: 'SV123',
        craft: 'Airbus A330',
        logo: './assets/FakeImage/Logo_of_Saudia 1.png'
    },
    class: 'Business Class',
    refundable: false,
    date: new Date('2025-06-22'),
    duration: '2h 45m',
    departure: {
        time: '11:40',
        code: 'JED',
        city: 'Jeddah',
        airport: 'King Abdulaziz Int\'l',
        airportName: 'King Abdulaziz Int\'l',
        terminal: 'Terminal 1'
    },
    arrival: {
        time: '15:25',
        code: 'DXB',
        city: 'Dubai',
        airport: 'Dubai International',
        airportName: 'Dubai International',
        terminal: 'Terminal 1'
    },
    traveler_name: 'Amr Al-Rashid',
};
export interface IFlights {
    origin: string;
    destination: string;
    date: string;
    time: string;
    flightNumber: string;
}
export interface ISeat {
    id: string;
    row: number;
    col: string;
    price: number;
    isBooked: boolean;
    isExit: boolean;
}
export const MOCK_FLIGHTs: IFlights = {
    origin: 'Jeddah (JED)',
    destination: 'Dubai (DXB)',
    date: 'Sun, 22 Jun 2025',
    time: '11:40 - 15:25',
    flightNumber: 'SV 123'
};
export function generateSeats(): ISeat[] {
    const seats: ISeat[] = [];
    const rows = [4, 5, 6, 7, 8, 9, 10, 11];
    const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
    const bookedSeats = new Set([
        '4B', '4E',
        '5A', '5D',
        '6C', '6F',
        '7B', '7E',
        '8A', '8C', '8F',
        '9D',
        '10B', '10E',
        '11A', '11F'
    ]);
    rows.forEach(row => {
        cols.forEach(col => {
            const seatId = `${row}${col}`;
            const isExit = row === 9;
            seats.push({
                id: seatId,
                row,
                col,
                price: isExit ? 50 : 0,
                isBooked: bookedSeats.has(seatId),
                isExit
            });
        });
    });
    return seats;
}
export const flights = [
    {
        id: 1,
        destination: '1',
        airline: {
            name: 'Saudia',
            logo: '/assets/FakeImage/Logo_of_Saudia 1.png'
        },
        date: 'Sun, 22 Jun 2025',
        departure: {
            time: '11:40',
            location: {
                code: 'JED',
                city: 'Jeddah',
                airportName: "King Abdulaziz Int'l",
                terminal: 'Terminal 1'
            }
        },
        arrival: {
            time: '15:25',
            location: {
                code: 'DXB',
                city: 'Dubai',
                airportName: "King Khaled Int'l",
                terminal: 'Terminal 5'
            }
        },
        duration: '2 h 45 m',
        type: 'Non Stop',
        status: {
            isRefundable: false,
            inPolicy: true
        },
        baggage: {
            cabin: true,
            checked: false
        }
    },
    {
        id: 2,
        destination: '2',
        airline: {
            name: 'Flynas',
            logo: '/assets/FakeImage/Logo_of_Saudia 1.png'
        },
        date: 'Mon, 23 Jun 2025',
        departure: {
            time: '04:50',
            location: {
                code: 'RUH',
                city: 'Riyadh',
                airportName: "King Khaled Int'l",
                terminal: 'T3'
            }
        },
        arrival: {
            time: '07:40',
            location: {
                code: 'CAI',
                city: 'Cairo',
                airportName: 'Cairo Int’l Airport',
                terminal: 'Terminal 2'
            }
        },
        duration: '2 h 50 m',
        type: 'Non Stop',
        status: {
            isRefundable: true,
            inPolicy: false
        },
        baggage: {
            cabin: true,
            checked: true
        }
    },
    {
        id: 3,
        destination: '3',
        airline: {
            name: 'Emirates',
            logo: '/assets/FakeImage/Logo_of_Saudia 1.png'
        },
        date: 'Tue, 24 Jun 2025',
        departure: {
            time: '21:10',
            location: {
                code: 'DMM',
                city: 'Dammam',
                airportName: "King Fahd Int'l",
                terminal: 'Terminal 4'
            }
        },
        arrival: {
            time: '00:25',
            location: {
                code: 'DXB',
                city: 'Dubai',
                airportName: "Dubai Int'l",
                terminal: 'Terminal 3'
            }
        },
        duration: '3 h 20 m',
        type: '1 Stop',
        status: {
            isRefundable: true,
            inPolicy: true
        },
        baggage: {
            cabin: true,
            checked: true
        }
    }
];
export const BAGS_ROUTES = [
    {
        type: 'OUTBOUND',
        from: {
            city: 'Jeddah',
            code: 'JED'
        },
        to: {
            city: 'Dubai',
            code: 'DXB'
        },
        checked: true
    },
    {
        type: 'RETURN',
        from: {
            city: 'Dubai',
            code: 'DXB'
        },
        to: {
            city: 'Jeddah',
            code: 'JED'
        },
        checked: false
    },
];
