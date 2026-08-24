import axios from "axios";

const API = "http://127.0.0.1:8000";

export const predictWaterQuality = async (data) => {

  const response = await axios.get(
    `${API}/predict`,
    {
      params: {
        pH: data.pH,
        TDS: data.TDS,
        turbidity: data.turbidity,
        temp: data.temp,
      },
    }
  );

  return response.data;

};