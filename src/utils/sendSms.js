import axios from "axios";

export const sendSMS = async (phone, otp) => {
  try {

    await axios.post(
      "https://www.fast2sms.com/dev/bulkV2",
      {
        route: "otp",
        variables_values: otp,
        numbers: phone,
      },
      {
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
        },
      }
    );

    return true;

  } catch (error) {
    console.log(
      "SMS Error:",
      error.response?.data || error.message
    );

    throw new Error("SMS sending failed");
  }
};