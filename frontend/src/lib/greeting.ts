export interface Greeting {
  title: string;
  message: string;
}

/** Uses the visitor's own clock. */
export function getGreeting(date: Date): Greeting {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return { title: "Good morning", message: "A fresh day is a good time to plan your money." };
  }
  if (hour >= 12 && hour < 17) {
    return { title: "Good afternoon", message: "Take a minute to see where your loan plans stand." };
  }
  return { title: "Good evening", message: "Wind down knowing exactly what your next loan would cost." };
}
