export const formatDateToLocal = (
  //dateStr: string,
  date: Date,
  locale: string = "fr-FR", //"en-US"
) => {
  //const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit", //"short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  const formatter = new Intl.DateTimeFormat(locale, options);
  return formatter.format(date);
};
