function fizzBuzz(): void {
  
  // Loop through numbers 1 to 100
  for (let i: number = 1; i <= 100; i++) {
    // Check if number is divisible by both 3 and 5
    if (i % 3 === 0 && i % 5 === 0) {
      console.log("FizzBuzz");
    // Check if number is divisible by 3
    } else if (i % 3 === 0) {
      console.log("Fizz");
    // Check if number is divisible by 5
    } else if (i % 5 === 0) {
      console.log("Buzz");
    // Print the number if none of the above conditions are met
    } else {
      console.log(i);
    }
  }
}

//  execute it
fizzBuzz();