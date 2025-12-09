import RideModel from "../models/rideModel.js";
import DriverModel from "../models/driverModel.js";
import { sendWhatsAppMessage } from "../middlewares/whatsappService.js";
import cron from "node-cron";
import parsePhoneNumberFromString from "libphonenumber-js";
import { formatInTimeZone } from "date-fns-tz";

function formatPhoneNumber(inputNumber, countryCode) {
  const phoneNumber = parsePhoneNumberFromString(inputNumber, countryCode);
  if (phoneNumber && phoneNumber.isValid()) {
    return phoneNumber.format("E.164");
  } else {
    throw new Error("Invalid phone number.");
  }
}

export const getRidesByDriverName = async (req, res) => {
  try {
    // Step 1: Replace %20 with spaces in the driver name
    let driverName = req.params.driverName;
    driverName = decodeURIComponent(driverName); // Decode any URL encoding (e.g., %20 to spaces)

    // Step 2: Call the RideModel function to retrieve rides by driver name
    const rides = await RideModel.getRidesByDriverName(driverName.trim());

    if (rides.length === 0) {
      return res
        .status(404)
        .json({ message: `No rides found for driver: ${driverName}` });
    }

    res.status(200).json(rides);
  } catch (error) {
    console.error("Error fetching rides by driver name:", error);
    res.status(500).json({ error: error.message });
  }
};

// Import the function from your utility file

export const addRide = async (req, res) => {
  try {
    const driver = await DriverModel.getDriverById(req.body.iddriver);
    const rideData = {
      ...req.body,
      driverName: driver.name,
      driverColor: driver.color,
    };

    const ride = await RideModel.createRide(rideData);
    const formattedPhoneNumber = formatPhoneNumber(driver.telNbr, "FR");

    const date = formatDate(ride.startTime); // Format date to 'YYYY-MM-DD'
    const startHour = formatTime(ride.startTime);
    const endHour = formatTime(ride.endTime);

    const currentDate = new Date();
    const franceDate = new Date(ride.startTime);

    const isSameDay = (date1, date2) => {
      return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
      );
    };

    const message = `Cher ${driver.name}, vous avez une nouvelle course de ${startHour} à ${endHour}.
    Détails:
    - Client: ${ride.clientName}
    - Lien de départ: ${ride.startinglink}
    - Destination: ${ride.destination}.`;

    // Adjust the UTC time to Tunisia local time

    // Generate cron expression for 14:05 on October 10, 2024
    const cronExpression = `${franceDate.getMinutes()} ${franceDate.getHours()} ${franceDate.getDate()} ${
      franceDate.getMonth() + 1
    } *`;

    console.log("Scheduling message with cron expression:", cronExpression);

    if (isSameDay(currentDate, franceDate)) {
      // Send the message immediately if it's today
      console.log("Sending the WhatsApp message immediately...");
      sendWhatsAppMessage(formattedPhoneNumber, message);
    } else {
      franceDate.setHours(5, 0, 0, 0); // Set to 14:35 France local time
      const task = cron.schedule(cronExpression, () => {
        console.log("Sending the scheduled WhatsApp message...");
        sendWhatsAppMessage(formattedPhoneNumber, message);

        // Stop the cron job after it has run once
        task.stop();
      });
    }

    // Schedule the message to be sent at 14:05 on October 10, 2024

    console.log("Scheduling message with cron expression:", cronExpression);

    cron.schedule(cronExpression, async () => {
      try {
        await sendWhatsAppMessage(formattedPhoneNumber, message);
        console.log("WhatsApp message sent successfully");
      } catch (error) {
        console.error("Error sending WhatsApp message:", error);
      }
    });

    res.status(201).json({ message: "Ride added successfully", ride });
  } catch (error) {
    console.error("Error adding ride:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getRide = async (req, res) => {
  try {
    const ride = await RideModel.getRideById(req.params.id);
    res.status(200).json(ride);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

export const updateRide = async (req, res) => {
  try {
    const ride = await RideModel.updateRideById(req.params.id, req.body);
    res.status(200).json({ message: "Ride updated successfully", ride });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

function formatDate(dateString) {
  const date = new Date(dateString);
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return new Intl.DateTimeFormat("fr-FR", options).format(date);
}

function formatTime(dateString) {
  const date = new Date(dateString);
  const options = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
  return new Intl.DateTimeFormat("fr-FR", options)
    .format(date)
    .replace(":", "h");
}

export const deleteRide = async (req, res) => {
  try {
    console.log("Starting deleteRide function");

    // Retrieve the ride data
    const ridedId = req.params.id;

    const ride = await RideModel.getRideById(ridedId);

    // Delete the ride
    await RideModel.deleteRideById(ridedId);

    const isSameDay = (date1, date2) => {
      return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
      );
    };

    // Retrieve the driver data
    const driver = await DriverModel.getDriverById(ride.iddriver);

    // Format the driver's phone number
    const formattedPhoneNumber = formatPhoneNumber(driver.telNbr, "FR");

    const date = formatDate(ride.startTime);
    const startHour = formatTime(ride.startTime);
    const endHour = formatTime(ride.endTime);
    const currentDate = new Date();
    const franceDate = new Date(ride.startTime);
    const cronExpression = `${franceDate.getMinutes()} ${franceDate.getHours()} ${franceDate.getDate()} ${
      franceDate.getMonth() + 1
    } *`;

    console.log("Scheduling message with cron expression:", cronExpression);

    // Compose the WhatsApp message
    const message = `Cher ${driver.name}, la course prévue le ${date} de ${startHour} à ${endHour} a été annulée.`;

    if (isSameDay(currentDate, franceDate)) {
      // Send the message immediately if it's today
      console.log("Sending the WhatsApp message immediately...");
      sendWhatsAppMessage(formattedPhoneNumber, message);
    } else {
      franceDate.setHours(5, 0, 0, 0); // Set to 14:35 France local time
      const task = cron.schedule(cronExpression, () => {
        console.log("Sending the scheduled WhatsApp message...");
        sendWhatsAppMessage(formattedPhoneNumber, message);

        // Stop the cron job after it has run once
        task.stop();
      });
    }

    res
      .status(200)
      .json({ message: "Ride deleted successfully and driver notified." });

    console.log("deleteRide function completed successfully");
  } catch (error) {
    console.error("Error in deleteRide function:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getAllRides = async (req, res) => {
  try {
    const rides = await RideModel.getAllRides();
    res.status(200).json(rides);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
