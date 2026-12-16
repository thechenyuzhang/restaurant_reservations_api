/* E3 app.js */
'use strict';
// log(datetime.format(new Date(), 'MMM DD YYYY HH:mm:ss')) -- how you find the current time

const log = console.log
const yargs = require('yargs').option('addRest', {
    type: 'array' // Allows you to have an array of arguments for particular command
  }).option('addResv', {
    type: 'array' 
  }).option('addDelay', {
    type: 'array' 
  })

const reservations = require('./reservations');

// datetime available if needed
const datetime = require('date-and-time') 

const yargs_argv = yargs.argv
// log(yargs_argv) // uncomment to see what is in the argument array

if ('addRest' in yargs_argv) {
	const args = yargs_argv['addRest']
	const rest = reservations.addRestaurant(args[0], args[1])
	if (rest.length > 0) {
		/* complete */ 
		log("Added restaurant " + args[0] + ".")
	} else {
		/* complete */ 
		log("Duplicate restaurant not added.")
	}
}

if ('addResv' in yargs_argv) {
	const args = yargs_argv['addResv']
	const resv = reservations.addReservation(args[0], args[1], args[2]);

	// Produce output below
	let reservation_time = datetime.format(resv.time, 'MMMM DD YYYY at h:mm A ')
	let reservation_num_people = "for " + args[2].toString() + " people."
	log("Added reservation at " + args[0] + ' on ' + reservation_time + reservation_num_people)
}

if ('allRest' in yargs_argv) {
	const restaurants = reservations.getAllRestaurants(); // get the array
	
	// Produce output below
	restaurants.map((rest) => {
		log(`${rest.name}: ${rest.description} - ${rest.numReservations} active reservations`)
	})
}

if ('restInfo' in yargs_argv) {
	const restaurants = reservations.getRestaurantByName(yargs_argv['restInfo']);

	// Produce output below
	const args = yargs_argv['restInfo']
	restaurants.map((rest) => {
		if (rest.name === args) {
			log(`${rest.name}: ${rest.description} - ${rest.numReservations} active reservations`)
		}
	})

}

if ('allResv' in yargs_argv) {
	const restaurantName = yargs_argv['allResv']
	const reservationsForRestaurant = reservations.getAllReservationsForRestaurant(restaurantName); // get the arary
	
	// Produce output below
	log(`Reservations for ${restaurantName}:`)
    const sortedReservations = reservationsForRestaurant.sort((a, b) => Date.parse(a.time) - Date.parse(b.time))

    // log the sorted array in the given format
	sortedReservations.map((reser) => {
		const dateyeartime =  datetime.format(new Date(reser.time), 'MMM DD YYYY, h:mm A,')
		log(`- ${dateyeartime} table for ${reser.people}`)
	})
	
}

if ('hourResv' in yargs_argv) {
	const time = yargs_argv['hourResv']
	const reservationsForRestaurant = reservations.getReservationsForHour(time); // get the arary
	
	// Produce output below
	log("Reservations in the next hour:")
	reservationsForRestaurant.map((reser) => {
		const dateyeartime =  datetime.format(new Date(reser.time), 'MMM DD YYYY, h:mm A,')
		log(`- ${reser.restaurant}: ${dateyeartime} table for ${reser.people}`)
	})
}

if ('checkOff' in yargs_argv) {
	const restaurantName = yargs_argv['checkOff']
	const earliestReservation = reservations.checkOffEarliestReservation(restaurantName); 
	
	if (earliestReservation) {
        const date = datetime.format(new Date(earliestReservation.time), 'MMM DD YYYY, h:mm A,')
        log(`Checked off reservation on ${date} table for ${earliestReservation.people}`)
    } else {
        log(`No reservations for ${restaurantName}.`)
    }
}

if ('addDelay' in yargs_argv) {
	const args = yargs_argv['addDelay']

	const resv = reservations.addDelayToReservations(args[0], args[1]);	
	// Produce output below
	log(`Reservations for ${args[0]}:`)
	resv.forEach((each) => {
		const dateyeartime =  datetime.format(each.time, 'MMM DD YYYY, h:mm A,')
		log(`- ${dateyeartime} table for ${each.people}`)
	})	
}

if ('status' in yargs_argv) {
	const status = reservations.getSystemStatus()

	// Produce output below
	log(`Number of restaurants: ${status.numRestaurants}`)
	log(`Number of total reservations: ${status.totalReservations}`)
	log(`Busiest restaurant: ${status.currentBusiestRestaurantName}`)
	log(`System started at: ${datetime.format(new Date(status.systemStartTime), 'MMM DD, YYYY, h:mm A')}`)
	
}

