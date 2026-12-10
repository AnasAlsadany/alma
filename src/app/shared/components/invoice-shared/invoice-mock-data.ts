// Invoice Data Mock For Flight Service
export const invoiceMockData = {
    corporateDetails: {
        corporate_logo:
            // 'https://upload.wikimedia.org/wikipedia/en/thumb/9/90/Saudia_Logo_2024.svg/1200px-Saudia_Logo_2024.svg.png',
            "assets/FakeImage/logoAlma.svg", // Temporary placeholder for logo
        corporate_name: 'Aurex Consulting Group',
        corporate_address: '123 Main St, Anytown, USA',
        corporate_phone: '123-456-7890',
        corporate_email: 'info@aurex.com',
    },
    parent_logo:
        'https://upload.wikimedia.org/wikipedia/en/thumb/9/90/Saudia_Logo_2024.svg/1200px-Saudia_Logo_2024.svg.png',
    invoice_id: 'MEMQLS',
    invoice_number: '90660',
    service_type: 'Flight',
    amount: 'SAR 875',
    traveler_name: 'Ahmed Raisi',
    invoice_upload_date: '12/05/2025',
    billing_entity: 'Badael',
    billing_name: 'Badael',
    entity_code: 'AADCM5146RST006',
    currency: 'SAR',
    vat_rate: '15%',
    notes:
        'Hi, your flight ticket from Jeddah to Dubai is confirmed. The ticket is attached to this email. Here’s your booking ID: EMT12121252.',

    // Specific Flight Data Pattern from Image
    flight_details: {
        airline_name: 'Saudia',
        flight_number: 'SV 1096',
        flight_class: 'Economy Class (V)',
        airline_logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/90/Saudia_Logo_2024.svg/1200px-Saudia_Logo_2024.svg.png',
        departure_date: 'Sunday, 22 June 2025',
        departure_time: '11:40',
        departure_location: 'Jeddah, King Abdulaziz Int\'l Terminal 1',
        arrival_date: 'Sunday, 22 June 2025',
        arrival_time: '15:25',
        arrival_location: 'Dubai, King Khaled Int\'l Terminal 5',
        duration: '2 h 45 m',
        flight_emission: '112 kg CO2e'
    },
    traveler_details: {
        name: 'Ahmed Raisi',
        type: 'Adult',
        frequent_flyer_no: '---',
        e_ticket_no: '065 3500761261269',
        barcode: '||||||||||||||||'
    },
    price_breakdown: [
        { item: 'Base Fare(1 Traveler)', amount: 787 },
        { item: 'Taxes & Fees', amount: 78 },
        { item: 'Convenience Fee*', amount: 10 },
        { item: 'Discount', amount: 0.00 },
    ],
    total_amount: 875,
    cancellation_charges: 'SAR 150 per pax per sector',
    customer_support: {
        email: 'amjad@almatravel.co',
        phone: '+96650872346',
        person: 'Amjad Abrar',
        timings: '24*7',
        address: '2786 Prince Saud Al Faisal, Al Khalidiyyah, Jedddah 23422, Saudi Arabia'
    },
    billed_to_details: {
        name: "Badael",
        address: "Al Fajr, Alyasmin, Riyadh 13322, Saudi Arabia",
        email: "m.ahmedraisi@almatravel.co",
        phone: "+966-0508723461"
    }
};
