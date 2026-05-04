import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

// Storage for votes
const votes = {
  option1: 0,
  option2: 0,
  option3: 0,
  option4: 0,
};

// Available options to vote for
const options = ["Option 1: JavaScript", "Option 2: Python", "Option 3: Rust", "Option 4: Go"];

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Helper function to prompt user
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Display voting menu
function displayMenu() {
  console.log("\n=== VOTING SYSTEM ===\n");
  console.log("What's your favorite programming language?");
  console.log("1. JavaScript");
  console.log("2. Python");
  console.log("3. Rust");
  console.log("4. Go");
  console.log("5. Show results");
  console.log("6. Exit\n");
}

// Record a vote
function recordVote(choice) {
  const voteMap = {
    "1": "option1",
    "2": "option2",
    "3": "option3",
    "4": "option4",
  };

  if (voteMap[choice]) {
    votes[voteMap[choice]]++;
    return true;
  }
  return false;
}

// Display results
function displayResults() {
  console.log("\n=== VOTING RESULTS ===\n");
  const total = Object.values(votes).reduce((sum, count) => sum + count, 0);

  if (total === 0) {
    console.log("No votes recorded yet.\n");
    return;
  }

  const results = [
    { name: "JavaScript", votes: votes.option1 },
    { name: "Python", votes: votes.option2 },
    { name: "Rust", votes: votes.option3 },
    { name: "Go", votes: votes.option4 },
  ];

  results.forEach((result) => {
    const percentage = ((result.votes / total) * 100).toFixed(1);
    const barLength = Math.round(result.votes / 2);
    const bar = "█".repeat(barLength);
    console.log(`${result.name}: ${result.votes} votes (${percentage}%) ${bar}`);
  });
  console.log(`\nTotal votes: ${total}\n`);
}

// Use Claude to generate insights about voting results
async function generateVotingInsights() {
  const total = Object.values(votes).reduce((sum, count) => sum + count, 0);

  if (total === 0) {
    console.log("No votes to analyze yet.\n");
    return;
  }

  const resultsText = `
JavaScript: ${votes.option1} votes
Python: ${votes.option2} votes
Rust: ${votes.option3} votes
Go: ${votes.option4} votes
Total votes: ${total}
`;

  console.log("\n=== AI-GENERATED INSIGHTS ===\n");
  console.log("Analyzing voting patterns...\n");

  const stream = await client.messages.stream({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Based on these voting results for favorite programming languages:\n${resultsText}\n\nProvide a brief, interesting analysis of what these voting patterns might suggest about developer preferences. Keep it to 2-3 sentences.`,
      },
    ],
  });

  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      process.stdout.write(chunk.delta.text);
    }
  }

  console.log("\n");
}

// Main voting loop
async function main() {
  console.log("Welcome to the Simple Voting System!");
  console.log("Vote for your favorite programming language.\n");

  let running = true;

  while (running) {
    displayMenu();
    const choice = await askQuestion("Enter your choice (1-6): ");

    switch (choice) {
      case "1":
      case "2":
      case "3":
      case "4":
        if (recordVote(choice)) {
          const languageMap = {
            "1": "JavaScript",
            "2": "Python",
            "3": "Rust",
            "4": "Go",
          };
          console.log(`\n✓ Vote recorded for ${languageMap[choice]}!`);
        }
        break;

      case "5":
        displayResults();
        if (Object.values(votes).reduce((sum, count) => sum + count, 0) > 0) {
          const insights = await askQuestion(
            "Would you like AI-generated insights? (y/n): "
          );
          if (insights.toLowerCase() === "y") {
            await generateVotingInsights();
          }
        }
        break;

      case "6":
        console.log("\nThank you for voting!");
        displayResults();
        running = false;
        break;

      default:
        console.log("\n✗ Invalid choice. Please try again.");
    }
  }

  rl.close();
}

// Run the application
main().catch(console.error);