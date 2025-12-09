const RideModel = require("../models/rideModel.js");
const CustomerModel = require("../models/customerModel.js");
const DriverModel = require("../models/driverModel.js");
const { sendWhatsAppMessage } = require("../middlewares/whatsappService.js");
const { scheduleOrSendWhatsAppMessage, cancelScheduledTasks } = require("../middlewares/schedulerService.js");
const parsePhoneNumberFromString = require("libphonenumber-js");

function formatPhoneNumber(inputNumber, countryCode) {
  const phoneNumber = parsePhoneNumberFromString(inputNumber, countryCode);
  if (phoneNumber && phoneNumber.isValid()) {
    return phoneNumber.format("E.164");
  } else {
    throw new Error("Invalid phone number.");
  }
}

function formatDateWithoutYear(dateString) {
  const date = new Date(dateString);
  const options = {
    weekday: "long",
    day: "numeric",
    month: "long"
  };
  return new Intl.DateTimeFormat("fr-FR", options).format(date);
}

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

exports.getRidesByDriverName = async (req, res) => {
  try {
    let driverName = req.params.driverName;
    driverName = decodeURIComponent(driverName);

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

exports.addRide = async (req, res) => {
  try {
    const driver = await DriverModel.getDriverById(req.body.iddriver);
    if (!driver) {
      return res.status(404).json({ error: "Driver not found" });
    }

    const client = await CustomerModel.getCustomerById(req.body.idclient);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    const rideData = {
      ...req.body,
      driverName: driver.name,
      driverColor: driver.color,
      clientName: client.clientName,
      clientTel: client.clientTel,
      statut: "pending",
    };

    const ride = await RideModel.createRide(rideData);

    res.status(201).json({ message: "Ride added successfully", ride });
  } catch (error) {
    console.error("Error adding ride:", error);
    res.status(500).json({ error: "Failed to add ride." });
  }
};

exports.getRide = async (req, res) => {
  try {
    const ride = await RideModel.getRideById(req.params.id);
    res.status(200).json(ride);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

exports.updateRide = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedRideData = req.body;

    console.log("Starting updateRide function");

    const ride = await RideModel.getRideById(id);
    if (!ride) {
      return res.status(404).json({ error: "Ride not found" });
    }

    const previousDriver = await DriverModel.getDriverById(ride.iddriver);
    const client = await CustomerModel.getCustomerById(updatedRideData.idclient);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    if (updatedRideData.iddriver) {
      const newDriver = await DriverModel.getDriverById(updatedRideData.iddriver);
      if (!newDriver) {
        return res.status(404).json({ error: "New driver not found" });
      }

      updatedRideData.driverName = newDriver.name;
      updatedRideData.driverColor = newDriver.color;
      updatedRideData.clientName = client.clientName;
    }

    if (ride.statut === "canceled" && !updatedRideData.statut) {
      updatedRideData.statut = "pending";
    }

    const updatedRide = await RideModel.updateRide(id, updatedRideData);
    console.log("Ride updated successfully in the database.");

    // Cancel any existing scheduled tasks for this ride
    await cancelScheduledTasks(id);

    if (updatedRide.statut !== "valide") {
      console.log(`Statut = ${updatedRide.statut}. Aucun message WhatsApp ne sera envoyé.`);
      return res.status(200).json({
        message: `Course mise à jour sans notification (statut: ${updatedRide.statut}).`,
        ride: updatedRide,
      });
    }

    const originalStart = new Date(ride.startTime);
    const originalEnd = new Date(ride.endTime);
    const newStart = new Date(updatedRide.startTime);
    const newEnd = new Date(updatedRide.endTime);

    const startTimeChanged = originalStart.getTime() !== newStart.getTime();
    const endTimeChanged = originalEnd.getTime() !== newEnd.getTime();
    const clientNameChanged = ride.clientName !== updatedRide.clientName;
    const departureChanged = ride.departure !== updatedRide.departure;
    const destinationChanged = ride.destination !== updatedRide.destination;
    const driverChanged = ride.iddriver !== updatedRideData.iddriver;
    const infoCompChanged = ride.infoComp !== updatedRide.infoComp;
    const nsecuChanged = ride.nsecu !== updatedRide.nsecu;
    const telProcheChanged = ride.telProche !== updatedRide.telProche;
    const nameProcheChanged = ride.nameProche !== updatedRide.nameProche;
    const btValideChanged = ride.btValide !== updatedRide.btValide;
    const clientTelChanged = ride.clientTel !== updatedRide.clientTel;

    const hasChanges =
      startTimeChanged ||
      endTimeChanged ||
      clientNameChanged ||
      departureChanged ||
      destinationChanged ||
      driverChanged ||
      infoCompChanged ||
      nsecuChanged ||
      nameProcheChanged ||
      telProcheChanged ||
      btValideChanged ||
      clientTelChanged;

    // COMMENTED OUT: Notify previous driver if driver changed
    // Now messages are sent immediately instead of scheduled
    if (driverChanged && previousDriver) {
      const previousDriverPhone = formatPhoneNumber(previousDriver.telNbr, "FR");
      const startHour = formatTime(new Date(ride.startTime));
      const date = formatDateWithoutYear(ride.startTime);
      
      const cancellationMessage = 
        "ANNULATION DE COURSE\n" +
        previousDriver.name + ", la course du " + date + " pour " + ride.clientName + " à " + startHour + " a été annulée.\n";

      try {
        // COMMENTED OUT: Was scheduling messages for future dates
        /*
        await scheduleOrSendWhatsAppMessage(
          id,
          new Date(ride.startTime),
          previousDriverPhone,
          cancellationMessage,
          'cancellation_previous'
        );
        */
        // TODO: Replace with direct send
        await sendWhatsAppMessage(previousDriverPhone, cancellationMessage);
        console.log("Message de l'ancien chauffeur planifié/envoyé.");
      } catch (err) {
        console.error("Erreur lors de l'envoi au chauffeur précédent :", err);
      }
    }

    // COMMENTED OUT: Send "NOUVELLE COURSE" to new driver if driver changed
    // Now messages are sent immediately instead of scheduled
    if (driverChanged && updatedRide.statut === "valide") {
      const newDriver = await DriverModel.getDriverById(updatedRideData.iddriver);
      const driverPhone = formatPhoneNumber(newDriver.telNbr, "FR");

      const startHour = formatTime(new Date(updatedRide.startTime));
      const endHour = formatTime(new Date(updatedRide.endTime));
      
      const messageNewRide = 
        "NOUVELLE COURSE " + newDriver.name + "\n" +
        "Client: " + updatedRide.clientName + "\n" +
        "Départ: " + startHour + " - RDV: " + endHour + "\n" +
        "\n" +
        "Adresse: " + updatedRide.departure + "\n" +
        "Tél: " + updatedRide.clientTel + "\n" +
        "RDV: " + updatedRide.destination + "\n" +
        "\n" +
        "N°sécu: " + updatedRide.nsecu + "\n" +
        "BT: " + updatedRide.btValide + "\n" +
        "Proche: " + updatedRide.nameProche + "\n" +
        "Tél: " + updatedRide.telProche + "\n" +
        "Infos: " + updatedRide.infoComp;

      // COMMENTED OUT: Was scheduling messages for future dates
      /*
      await scheduleOrSendWhatsAppMessage(
        id,
        new Date(updatedRide.startTime),
        driverPhone,
        messageNewRide,
        'new_driver'
      );
      */
      // TODO: Replace with direct send
       await sendWhatsAppMessage(driverPhone, messageNewRide);
    }

    // COMMENTED OUT: Notify driver if other ride information changed
    // Now messages are sent immediately instead of scheduled
    if (hasChanges && updatedRide.statut === "valide" && !driverChanged) {
      const newDriver = await DriverModel.getDriverById(updatedRideData.iddriver);
      const driverPhone = formatPhoneNumber(newDriver.telNbr, "FR");

      const rideDate = new Date(updatedRide.startTime);
      const daysOfWeek = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
      const dayName = daysOfWeek[rideDate.getDay()];
      const dayNumber = rideDate.getDate();
      const monthName = months[rideDate.getMonth()];

      let messageChanges = 
        "MODIFICATION COURSE " + updatedRide.driverName + "\n" +
        updatedRide.clientName + " " + dayName  + " " + dayNumber + " " + monthName + "\n" +
        "\n";

      if (startTimeChanged || endTimeChanged) {
        messageChanges += "Horaires modifiés:" + "\n";
        messageChanges += "Avant: Départ " + formatTime(originalStart) + " - RDV: " + formatTime(originalEnd) + "\n";
        messageChanges += "Maintenant: Départ " + formatTime(newStart) + " - RDV " + formatTime(newEnd) + "\n";
        messageChanges += "\n";
      }

      if (departureChanged || destinationChanged) {
        messageChanges += "Adresses modifiées:" + "\n";
        if (departureChanged) {
          messageChanges += "Départ: " + updatedRide.departure + "\n";
        }
        if (destinationChanged) {
          messageChanges += "RDV: " + updatedRide.destination + "\n";
        }
      }

      if (clientTelChanged) {
        messageChanges += "Tél modifié: " + updatedRide.clientTel + "\n";
      }

      if (telProcheChanged) {
        messageChanges += "Tél proche modifié: " + updatedRide.telProche + "\n";
      }

      if (nameProcheChanged) {
        messageChanges += "Nom proche modifié: " + updatedRide.nameProche + "\n";
      }

      if (departureChanged || destinationChanged || clientTelChanged || telProcheChanged || nameProcheChanged) {
        messageChanges += "\n";
      }

      if (infoCompChanged) {
        messageChanges += "Infos modifiés:" + "\n" + updatedRide.infoComp;
      }

      if (nsecuChanged) {
        messageChanges += "\n" + "Numéro sécu modifié: " + updatedRide.nsecu;
      }

      if (btValideChanged) {
        messageChanges += "\n" + "Statut BT modifié: " + updatedRide.btValide;
      }

      if (clientNameChanged) {
        messageChanges = 
          "MODIFICATION COURSE " + updatedRide.driverName + "\n" +
          "Le client a été modifié" + "\n" +
          updatedRide.clientName + " " + dayNumber + " " + dayName + " " + monthName + "\n" +
          "\n" +
          "Détails:" + "\n" +
          "Départ " + formatTime(newStart) + " - RDV: " + formatTime(newEnd) + "\n" +
          "Départ: " + updatedRide.departure + "\n" +
          "RDV: " + updatedRide.destination + "\n" +
          "Tél: " + updatedRide.clientTel + "\n" +
          "Tél proche: " + updatedRide.telProche + "\n" +
          "Numéro sécu: " + updatedRide.nsecu + "\n" +
          "BT: " + updatedRide.btValide + "\n" +
          "Infos:" + "\n" +
          updatedRide.infoComp;
      }

      // COMMENTED OUT: Was scheduling messages for future dates
      /*
      await scheduleOrSendWhatsAppMessage(
        id,
        new Date(updatedRide.startTime),
        driverPhone,
        messageChanges,
        'modification'
      );
      */
      // TODO: Replace with direct send
      await sendWhatsAppMessage(driverPhone, messageChanges);
    }

    res.status(200).json({
      message: "Course mise à jour et notifications envoyées si nécessaires.",
      ride: updatedRide,
    });

    console.log("updateRide terminé avec succès.");
  } catch (error) {
    console.error("Erreur dans updateRide :", error);
    res.status(500).json({ error: error.message });
  }
};

exports.deleteRide = async (req, res) => {
  try {
    console.log("============================================");
    console.log("🗑️ Starting deleteRide function");
    console.log("============================================");

    const rideId = req.params.id;
    console.log(`📝 Ride ID from params: "${rideId}"`);
    console.log(`   Type: ${typeof rideId}`);
    console.log(`   Length: ${rideId.length}`);
    
    const ride = await RideModel.getRideById(rideId);

    if (!ride) {
      console.log("❌ Ride not found in database");
      return res.status(404).json({ error: "Ride not found" });
    }

    console.log(`✅ Ride found:`);
    console.log(`   Client: ${ride.clientName}`);
    console.log(`   Status: ${ride.statut}`);
    console.log(`   Start: ${ride.startTime}`);

    const driver = await DriverModel.getDriverById(ride.iddriver);
    if (!driver) {
      console.log("❌ Driver not found");
      return res.status(404).json({ error: "Driver not found" });
    }

    console.log(`✅ Driver found: ${driver.name}`);

    // Cancel any existing scheduled tasks (removes future notifications)
    console.log(`\n🔄 Attempting to cancel scheduled tasks for ride: ${rideId}`);
    const cancelledCount = await cancelScheduledTasks(rideId);
    console.log(`📊 Result: Cancelled ${cancelledCount} scheduled task(s) for ride ${rideId}\n`);

    // Update ride status to canceled in database
    console.log(`💾 Updating ride status to "canceled" in database...`);
    await RideModel.updateRide(rideId, { statut: "canceled" });
    console.log(`✅ Ride status updated to canceled`);

    // Send cancellation message immediately if ride was validated
    // (regardless of the date - removed the "isToday" check)
    if (ride.statut === "valide") {
      console.log(`\n📱 Sending immediate cancellation message...`);
      
      const startHour = formatTime(ride.startTime);
      const date = formatDateWithoutYear(ride.startTime);

      const message = `ANNULATION DE COURSE\n${driver.name}, la course du ${date} pour ${ride.clientName} à ${startHour} a été annulée.`;
      const formattedPhoneNumber = formatPhoneNumber(driver.telNbr, "FR");

      console.log(`   To: ${formattedPhoneNumber}`);
      console.log(`   Message preview: ${message.substring(0, 50)}...`);

      // Send immediately (not scheduled)
      await sendWhatsAppMessage(formattedPhoneNumber, message);
      
      console.log("✅ Cancellation message sent immediately");
      console.log("============================================\n");
      
      return res.status(200).json({ 
        message: "Ride canceled successfully. Driver notified immediately.",
        cancelledTasks: cancelledCount
      });
    } else if (ride.statut === "pending") {
      console.log("⚠️ Ride was in pending status. No message sent.");
      console.log("============================================\n");
      
      return res.status(200).json({ 
        message: "Ride canceled successfully. No notification sent (ride was pending).",
        cancelledTasks: cancelledCount
      });
    } else {
      console.log("⚠️ Ride was already canceled or in another status. No message sent.");
      console.log("============================================\n");
      
      return res.status(200).json({ 
        message: "Ride canceled successfully.",
        cancelledTasks: cancelledCount
      });
    }

  } catch (error) {
    console.error("❌ ERROR in deleteRide function:", error);
    console.error("   Message:", error.message);
    console.error("   Stack:", error.stack);
    console.log("============================================\n");
    res.status(500).json({ error: error.message });
  }
};

exports.getAllRides = async (req, res) => {
  try {
    const rides = await RideModel.getAllRides();
    res.status(200).json(rides);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.validateRide = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("[Controller] Validating ride ID:", id);

    if (!id) {
      return res.status(400).json({ error: "Ride ID is required." });
    }

    const updatedRide = await RideModel.validateRide(id);

    const driver = await DriverModel.getDriverById(updatedRide.iddriver);
    if (!driver) {
      return res.status(404).json({ error: "Driver not found" });
    }

    const startHour = formatTime(updatedRide.startTime);
    const endHour = formatTime(updatedRide.endTime);

    const messageChanges = 
      "NOUVELLE COURSE " + driver.name + "\n" +
      "Client: " + updatedRide.clientName + "\n" +
      "Départ: " + startHour + " - RDV: " + endHour + "\n" +
      "\n" +
      "Adresse: " + updatedRide.departure + "\n" +
      "Tél: " + updatedRide.clientTel + "\n" +
      "RDV: " + updatedRide.destination + "\n" +
      "\n" +
      "N°sécu: " + updatedRide.nsecu + "\n" +
      "BT: " + updatedRide.btValide + "\n" +
      "Proche: " + updatedRide.nameProche + "\n" +
      "Tél: " + updatedRide.telProche + "\n" +
      "Infos: " + updatedRide.infoComp;

    const formattedPhoneNumber = formatPhoneNumber(driver.telNbr, "FR");

    // COMMENTED OUT: This was scheduling messages for future dates
    // Now all messages are sent immediately regardless of the ride date
    /*
    await scheduleOrSendWhatsAppMessage(
      id,
      new Date(updatedRide.startTime),
      formattedPhoneNumber,
      messageChanges,
      'validation'
    );
    */

   await sendWhatsAppMessage(formattedPhoneNumber, messageChanges);

    res.status(200).json({
      message: "Ride validated successfully and driver notified.",
      ride: updatedRide,
    });

    console.log("[Controller] Ride validation completed successfully");
  } catch (error) {
    console.error("[Controller] Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};