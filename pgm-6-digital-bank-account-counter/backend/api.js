/*
  APIs used in this program

  CRUD
    POST   /api/accounts                  -> add an account          (Task 1: initialize the balance)
    GET    /api/accounts                  -> get all accounts
    PUT    /api/accounts/:id              -> update an account
    DELETE /api/accounts/:id              -> delete an account

  Tasks
    PUT    /api/deposit/:id               -> Task 2: balance + amount
    PUT    /api/withdraw/:id              -> Task 3: balance - amount (only if there is enough money)
    PUT    /api/double/:id                -> Task 4: balance x 2 (promotional bonus)
    PUT    /api/reset/:id                 -> Task 5: balance back to 0
    GET    /api/balance/:id               -> Task 5: fetch the balance
*/

const express = require("express");
const { Account } = require("./db/schema");

const router = express.Router();

router.post("/api/accounts", async function (req, res) {
  try {
    const account = await Account.create(req.body);
    res.status(201).json({ message: `Account of "${account.holderName}" added`, account: account });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/accounts", async function (req, res) {
  try {
    const accounts = await Account.find();
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/accounts/:id", async function (req, res) {
  try {
    const account = await Account.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Account updated", account: account });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/accounts/:id", async function (req, res) {
  try {
    await Account.findByIdAndDelete(req.params.id);
    res.json({ message: "Account deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/deposit/:id", async function (req, res) {
  try {
    const amount = Number(req.body.amount);
    const account = await Account.findById(req.params.id);

    if (amount <= 0) {
      res.status(400).json({ message: "Amount must be more than 0" });
    } else {
      account.balance = account.balance + amount;
      await account.save();
      res.json({ message: `₹${amount} deposited`, balance: account.balance });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/withdraw/:id", async function (req, res) {
  try {
    const amount = Number(req.body.amount);
    const account = await Account.findById(req.params.id);

    if (amount <= 0) {
      res.status(400).json({ message: "Amount must be more than 0" });
    } else if (amount > account.balance) {
      res.status(400).json({ message: `Not enough balance. Balance is only ₹${account.balance}` });
    } else {
      account.balance = account.balance - amount;
      await account.save();
      res.json({ message: `₹${amount} withdrawn`, balance: account.balance });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/double/:id", async function (req, res) {
  try {
    const account = await Account.findById(req.params.id);
    account.balance = account.balance * 2;
    await account.save();
    res.json({ message: "Promotional bonus added. Balance doubled!", balance: account.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/reset/:id", async function (req, res) {
  try {
    const account = await Account.findById(req.params.id);
    account.balance = 0;
    await account.save();
    res.json({ message: "Balance reset to 0", balance: account.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/balance/:id", async function (req, res) {
  try {
    const account = await Account.findById(req.params.id);
    res.json({ message: `Balance of ${account.holderName}: ₹${account.balance}`, balance: account.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
