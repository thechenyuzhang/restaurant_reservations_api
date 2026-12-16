/* Reservations.js */ 
'use strict';

const log = console.log
const fs = require('fs');
const datetime = require('date-and-time')

const startSystem = () => {
    if (!fs.existsSync('status.json')) {
        fs.writeFileSync('status.json', JSON.stringify({systemStartTime: new Date()}), {flag: 'wx'})
    }
    return getSystemStatus()
}

/*********/

// You may edit getSystemStatus below.  You will need to call updateSystemStatus() here, which will write to the json file
const getSystemStatus = () => {
	// update the status.json file
	updateSystemStatus()
	const status = fs.readFileSync('status.json')
	return JSON.parse(status)
}

/* Helper functions to save JSON */
const updateSystemStatus = () => {
	/* Add your code below */
	
	// update the status below
	const old_status = fs.readFileSync('status.json')

	const status = {
		numRestaurants: getAllRestaurants().length,
		totalReservations: getAllReservations().length,
		currentBusiestRestaurantName: find_busiest_restaurant(),
		systemStartTime: JSON.parse(old_status).systemStartTime
	}


	fs.writeFileSync('status.json', JSON.stringify(status))
}

const saveRestaurantsToJSONFile = (restaurants) => {
	/* Add your code below */
	fs.writeFileSync('restaurants.json', JSON.stringify(restaurants))
};

const saveReservationsToJSONFile = (reservations) => {
	/* Add your code below */
	fs.writeFileSync('reservations.json', JSON.stringify(reservations))
};

/*********/

// Should return an array of length 0 or 1.
const addRestaurant = (name, description) => {
	const restaurant = {
		name,
		description,
		numReservations: 0
	}

	const restaurants = getAllRestaurants()
	if (Object.keys(getRestaurantByName(name)).length !== 0) {
		// if obj exist
		return []
	} else {
		// if doesen't exist
		restaurants.push(restaurant)
		saveRestaurantsToJSONFile(restaurants)
		return [restaurant];
	}
}

// should return the added reservation object
const addReservation = (restaurant, time, people) => {
	
	/* Add your code below */

	const reservation = {
		restaurant,
		time: datetime.parse(time, 'MMM DD YYYY HH:mm:ss'),
		people
	}

	const reservations = getAllReservations()
	// Assume: There are no 'duplicate' reservations; adding a reservation to a non-existing restaurant
	reservations.push(reservation)
	saveReservationsToJSONFile(reservations)
	
	// update the restaurant info
	const restaurants = getAllRestaurants()
	restaurants.map((rest) => {
		if (rest.name === restaurant) {
			rest.numReservations += 1
		}
	})
	saveRestaurantsToJSONFile(restaurants)
	return reservation;
}


/// Getters - use functional array methods when possible! ///

// An absent store is empty. A damaged or inaccessible one must never be overwritten.
const readRows = (file) => {
    try {
        const rows = JSON.parse(fs.readFileSync(file, 'utf8'))
        if (!Array.isArray(rows)) throw new TypeError('Expected an array in ' + file)
        return rows
    } catch (error) {
        if (error.code === 'ENOENT') return []
        throw error
    }
}

const getAllRestaurants = () => readRows('restaurants.json')

// returns a list of objs
// Should return the restaurant object if found, or an empty object if the restaurant is not found.
const getRestaurantByName = (name) => {
	/* Add your code below */
	// return the restaurant object if we can find it
	const restaurants = getAllRestaurants()
	const restaurant = restaurants.filter((rest) => rest.name === name)
	return restaurant
};

const getAllReservations = () => readRows('reservations.json')

const getAllReservationsForRestaurant = (name) => {
	/* Add your code below */
	const reservations = getAllReservations()
	const reservations_by_restaurant = reservations.filter((reser) => reser.restaurant === name)
	return reservations_by_restaurant
};


// Should return an array
const getReservationsForHour = (time) => {
    const start = datetime.parse(time, 'MMM DD YYYY HH:mm:ss').getTime()
    return getAllReservations().filter(({time}) => {
        const elapsed = Date.parse(time) - start
        return elapsed >= 0 && elapsed <= 60 * 60 * 1000
    })
}

const checkOffEarliestReservation = (restaurantName) => {
    const rows = getAllReservations()
    let first = -1
    rows.forEach((row, i) => {
        if (row.restaurant !== restaurantName) return
        if (first === -1 || Date.parse(row.time) < Date.parse(rows[first].time)) first = i
    })
    if (first === -1) return undefined

    const [removed] = rows.splice(first, 1)
    const restaurants = getAllRestaurants()
    const restaurant = restaurants.find(row => row.name === restaurantName)
    if (restaurant) restaurant.numReservations = rows.filter(r => r.restaurant === restaurantName).length
    saveReservationsToJSONFile(rows)
    saveRestaurantsToJSONFile(restaurants)
    return removed
}

// return the new reservation info associated with the restaurant
const addDelayToReservations = (restaurant, minutes) => {
	// Hint: try to use a functional array method
	const new_reservation_info = []
	const reservations = getAllReservations()
	reservations.map((reser) => {
		if (reser.restaurant === restaurant) {
			const new_time = datetime.addMinutes(new Date(reser.time), minutes)
			reser.time = new_time
			new_reservation_info.push(reser)
		}
	})

	saveReservationsToJSONFile(reservations)

	return new_reservation_info
}

// return the name of the busiest restaurant
const find_busiest_restaurant = () => {
	const restaurants = getAllRestaurants()
	const result = restaurants.sort(
		function(a, b) {
			const int_a = a.numReservations
			const int_b = b.numReservations
			return int_b - int_a
		}
	)
	return result[0]?.name ?? null
}
startSystem(); // start the system to create status.json (should not be called in app.js)

// May not need all of these in app.js..but they're here.
module.exports = {
	addRestaurant,
	getSystemStatus,
	getRestaurantByName,
	getAllRestaurants,
	getAllReservations,
	getAllReservationsForRestaurant,
	addReservation,
	checkOffEarliestReservation,
	getReservationsForHour,
	addDelayToReservations
}

