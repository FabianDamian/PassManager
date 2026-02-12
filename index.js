#!/usr/bin/env node

const { program } = require("commander");
const inquirer = require("inquirer");
const clipboardy = require("clipboardy");
const { loadVault, saveVault } = require("./db");
const { generatePassword } = require("./password");

program
  .command("add <service>")
  .description("Dodaj nowe hasło")
  .action(async (service) => {
    const { masterPassword } = await inquirer.prompt([
      { type: "password", name: "masterPassword", message: "Hasło główne:" }
    ]);

    let vault;
    try {
      vault = loadVault(masterPassword);
    } catch {
      console.log("❌ Niepoprawne hasło główne");
      return;
    }

    const { username, auto } = await inquirer.prompt([
      { name: "username", message: "Login:" },
      { type: "confirm", name: "auto", message: "Wygenerować hasło?" }
    ]);

    let password;
    if (auto) {
      password = generatePassword();
      console.log("🔐 Wygenerowane hasło:", password);
    } else {
      const result = await inquirer.prompt([
        { type: "password", name: "password", message: "Hasło:" }
      ]);
      password = result.password;
    }

    vault[service] = { username, password };
    saveVault(vault, masterPassword);
    console.log("✅ Zapisano");
  });

program
  .command("get <service>")
  .description("Pobierz hasło i skopiuj do schowka")
  .action(async (service) => {
    const { masterPassword } = await inquirer.prompt([
      { type: "password", name: "masterPassword", message: "Hasło główne:" }
    ]);

    try {
      const vault = loadVault(masterPassword);

      if (!vault[service]) {
        console.log("❌ Nie znaleziono usługi");
        return;
      }

      clipboardy.writeSync(vault[service].password);
      console.log("📋 Hasło skopiowane do schowka!");
      console.log("Login:", vault[service].username);
    } catch {
      console.log("❌ Niepoprawne hasło główne");
    }
  });

program.parse();
