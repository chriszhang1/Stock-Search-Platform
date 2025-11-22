require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { format, subDays, subYears } = require('date-fns');
const finnhub = require('finnhub');
const axios = require('axios');
const path = require('path');
const { MongoClient, Collection } = require('mongodb');
const PORT = process.env.PORT || 3000;

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const POLYGON_API_KEY = process.env.Polygon_API_KEY || process.env.POLYGON_API_KEY;
const MONGODB_URI = process.env.MONGODB_URI;
const DEFAULT_USER_ID = process.env.DEFAULT_USER_ID || 'user';

['FINNHUB_API_KEY', 'POLYGON_API_KEY', 'MONGODB_URI'].forEach((key) => {
  if (!process.env[key]) {
    console.warn(`Warning: Missing ${key} environment variable.`);
  }
});

if (!FINNHUB_API_KEY || !POLYGON_API_KEY || !MONGODB_URI) {
  throw new Error('Required environment variables are missing. Check FINNHUB_API_KEY, POLYGON_API_KEY, and MONGODB_URI.');
}

const app = express();

// Middleware to parse JSON bodies and enable CORS
app.use(express.json());
app.use(cors());
app.use(morgan('combined'));

// Setup Finnhub API
const api_key = finnhub.ApiClient.instance.authentications['api_key'];
api_key.apiKey = FINNHUB_API_KEY; // Use your Finnhub API key
const finnhubClient = new finnhub.DefaultApi();

// API endpoint
app.get('/api/stock-search/:query', async (req, res) => {
  const query = req.params.query;

  finnhubClient.symbolSearch(query, (error, data) => {
    if (error) {
      return res.status(500).json({ message: 'Error fetching data from Finnhub' });
    }

    // Filter results based on your criteria
    const filteredResults = data.result.filter(stock => 
      stock.type === 'Common Stock' && !stock.symbol.includes('.')
    );

    res.json(filteredResults);
  });
});

app.get('/api/search/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  finnhubClient.companyProfile2({'symbol': symbol.toUpperCase()}, (error, data, response) => {
    res.json(data);
  });
});

app.get('/api/quote/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const url = `https://finnhub.io/api/v1/quote?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`;

  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching the quote');
    });
});

app.get('/api/peer/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const url = `https://finnhub.io/api/v1/stock/peers?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`;
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching peers');
    });
});

app.get('/api/hourly/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const from = format(subDays(new Date(), 1), 'yyyy-MM-dd');
  const to = format(new Date(), 'yyyy-MM-dd');
  const url = `https://api.polygon.io/v2/aggs/ticker/${symbol.toUpperCase()}/range/1/hour/${from}/${to}?adjusted=true&sort=asc&apiKey=${POLYGON_API_KEY}`
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching hourly data');
    });
});

app.get('/api/hourly/:ticker/:from/:to', (req, res) => {
  const symbol = req.params.ticker;
  const from = req.params.from;
  const to = req.params.to;
  const url = `https://api.polygon.io/v2/aggs/ticker/${symbol.toUpperCase()}/range/1/hour/${from}/${to}?adjusted=true&sort=asc&apiKey=${POLYGON_API_KEY}`
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching hourly data');
    });
});

app.get('/api/news/:ticker/:from/:to', (req, res) => {
  const symbol = req.params.ticker;
  const from = req.params.from;
  const to = req.params.to;
  const url = `https://finnhub.io/api/v1/company-news?symbol=${symbol.toUpperCase()}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`;
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching news');
    });
});

app.get('/api/news/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const from = format(subDays(new Date(), 7), 'yyyy-MM-dd');
  const to = format(new Date(), 'yyyy-MM-dd');
  const url = `https://finnhub.io/api/v1/company-news?symbol=${symbol.toUpperCase()}&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`;
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching news');
    });
});

app.get('/api/historical/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const from = format(subYears(new Date(), 2), 'yyyy-MM-dd'); // Two years ago from today
  const to = format(new Date(), 'yyyy-MM-dd');
  const url = `https://api.polygon.io/v2/aggs/ticker/${symbol.toUpperCase()}/range/1/day/${from}/${to}?adjusted=true&sort=asc&apiKey=${POLYGON_API_KEY}`
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching hourly data');
    });
});

app.get('/api/historical/:ticker/:from/:to', (req, res) => {
  const symbol = req.params.ticker;
  const from = req.params.from; // Two years ago from today
  const to = req.params.to;
  const url = `https://api.polygon.io/v2/aggs/ticker/${symbol.toUpperCase()}/range/1/day/${from}/${to}?adjusted=true&sort=asc&apiKey=${POLYGON_API_KEY}`
  axios.get(url)
    .then(response => {
      res.json(response.data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching hourly data');
    });
});

app.get('/api/insider/:ticker/:to', (req, res) => {
  const symbol = req.params.ticker;
  const to = req.params.to;
  const url = `https://finnhub.io/api/v1/stock/insider-sentiment?symbol=${symbol.toUpperCase()}&from=2022-01-01&to=${to}&token=${FINNHUB_API_KEY}`;
  axios.get(url)
    .then(response => {
      const data = response.data.data;

      let totalMSPR = 0;
      let positiveMSPR = 0;
      let negativeMSPR = 0;
      let totalChange = 0;
      let positiveChange = 0;
      let negativeChange = 0;

      data.forEach(item => {
        totalMSPR += item.mspr;
        totalChange += item.change;

        if (item.mspr > 0) positiveMSPR += item.mspr;
        if (item.mspr < 0) negativeMSPR += item.mspr;
        if (item.change > 0) positiveChange += item.change;
        if (item.change < 0) negativeChange += item.change;
      });
      
      const aggregates = {
        "totalMSPR": totalMSPR,
        "positiveMSPR": positiveMSPR,
        "negativeMSPR": negativeMSPR,
        "totalChange": totalChange,
        "positiveChange": positiveChange,
        "negativeChange": negativeChange
      };
      res.json(aggregates);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching insider sentiments');
    });
});

app.get('/api/insider/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const to = req.params.to;
  const url = `https://finnhub.io/api/v1/stock/insider-sentiment?symbol=${symbol.toUpperCase()}&from=2022-01-01&token=${FINNHUB_API_KEY}`;
  axios.get(url)
    .then(response => {
      const data = response.data.data;

      let totalMSPR = 0;
      let positiveMSPR = 0;
      let negativeMSPR = 0;
      let totalChange = 0;
      let positiveChange = 0;
      let negativeChange = 0;

      data.forEach(item => {
        totalMSPR += item.mspr;
        totalChange += item.change;

        if (item.mspr > 0) positiveMSPR += item.mspr;
        if (item.mspr < 0) negativeMSPR += item.mspr;
        if (item.change > 0) positiveChange += item.change;
        if (item.change < 0) negativeChange += item.change;
      });
      
      const aggregates = {
        "totalMSPR": totalMSPR,
        "positiveMSPR": positiveMSPR,
        "negativeMSPR": negativeMSPR,
        "totalChange": totalChange,
        "positiveChange": positiveChange,
        "negativeChange": negativeChange
      };
      res.json(aggregates);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching insider sentiments');
    });
});

app.get('/api/trend/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const url = `https://finnhub.io/api/v1/stock/recommendation?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`
  axios.get(url)
    .then(response => {
      let buy = [];
      let hold = [];
      let period = [];
      let sell = [];
      let strongBuy = [];
      let strongSell = [];

      // Process each item in the response
      response.data.forEach(item => {
        buy.push(item.buy);
        hold.push(item.hold);
        period.push(item.period);
        sell.push(item.sell);
        strongBuy.push(item.strongBuy);
        strongSell.push(item.strongSell);
      });

      // Construct the aggregated data object
      const aggregates = {
        "buy": buy,
        "hold": hold,
        "period": period,
        "sell": sell,
        "strongBuy": strongBuy,
        "strongSell": strongSell
      };
      res.json(aggregates);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching recommendation data');
    });
});

app.get('/api/eps/:ticker', (req, res) => {
  const symbol = req.params.ticker;
  const url = `https://finnhub.io/api/v1/stock/earnings?symbol=${symbol.toUpperCase()}&token=${FINNHUB_API_KEY}`
  axios.get(url)
    .then(response => {
      const data = response.data.map(item => {
        // Replace null values with 0 for each key in the item
        Object.keys(item).forEach(key => {
          if (item[key] === null) {
            item[key] = 0;
          }
        });
        return item;
      });
      res.json(data);
    })
    .catch(error => {
      console.error(error);
      res.status(500).send('Error fetching earnings data');
    });
});


// Serve static files from the Angular app build directory
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB
async function setupMongoDB() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('Connected successfully to MongoDB Atlas');

    const db = client.db("stockPortfolio");
    const collection = db.collection('users');
    const userID = DEFAULT_USER_ID;

    // Setup MongoDB-dependent route
    app.get('/api/balance', async (req, res) => {
      try {
        const user = await collection.findOne({ userID: "user" });
        if (user && user.balance) {
          res.json(user.balance);
        } else {
          res.status(404).send('User not found');
        }
      } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
      }
    });

    app.get('/api/watchlist', async (req, res) => {
      try {
        const user = await collection.findOne({ userID: userID });
        if (user && user.watchlist) {
          // Map through the watchlist to replace null values with 0
          const watchlist = user.watchlist;
          res.json(watchlist);
        } else {
          res.status(404).send('User not found');
        }
      } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
      }
    });

    app.get('/api/portfolio', async (req, res) => {
      try {
        const user = await collection.findOne({ userID: userID });
        if (user && user.portfolio) {
          // Map through the watchlist to replace null values with 0
          const portfolio = user.portfolio;
          res.json(portfolio);
        } else {
          res.status(404).send('User not found');
        }
      } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
      }
    });

    app.delete('/api/watchlist/:symbol', async (req, res) => {
      const symbolToRemove = req.params.symbol;
    
      try {
        const result = await collection.updateOne(
          { userID: userID },
          { $pull: { watchlist: { symbol: symbolToRemove } } }
        );
    
        if (result.modifiedCount === 1) {
          // Send a JSON response
          res.json({ message: 'Stock removed from watchlist' });
        } else {
          // Send a JSON response with a different status code and message
          res.status(404).json({ message: 'Stock not found in watchlist or no changes made' });
        }
      } catch (error) {
        console.error('Failed to remove stock from watchlist:', error);
        // Send a JSON response with error details
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
      }
    });

    app.delete('/api/portfolio/:symbol', async (req, res) => {
      const symbolToRemove = req.params.symbol;
    
      try {
        const result = await collection.updateOne(
          { userID: userID },
          { $pull: { portfolio: { symbol: symbolToRemove } } }
        );
    
        if (result.modifiedCount === 1) {
          // Send a JSON response
          res.json({ message: 'Stock removed from portfolio' });
        } else {
          // Send a JSON response with a different status code and message
          res.status(404).json({ message: 'Stock not found in portfolio or no changes made' });
        }
      } catch (error) {
        console.error('Failed to remove stock from portfolio:', error);
        // Send a JSON response with error details
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
      }
    });
    

    app.post('/api/watchlist', async (req, res) => {
      const { symbol, name } = req.body;
    
      if (!symbol || !name) {
        return res.status(400).json({ message: 'Symbol and name are required.' });
      }
    
      try {
        // Check if the stock is already in the watchlist
        const user = await collection.findOne({ userID: userID, 'watchlist.symbol': symbol });
    
        if (user) {
          return res.status(409).json({ message: 'Stock is already in the watchlist.' });
        }
    
        // Add the new stock to the watchlist
        const result = await collection.updateOne(
          { userID: userID },
          { $push: { watchlist: { symbol, name } } }
        );
    
        if (result.modifiedCount === 1) {
          res.status(201).json({ message: 'Stock added to watchlist' });
        } else {
          res.status(404).json({ message: 'User not found' });
        }
      } catch (error) {
        console.error('Failed to add stock to watchlist:', error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
      }
    });

  

    app.post('/api/portfolio/buy', async (req, res) => {
      const { symbol, quantity, price } = req.body; // price is the purchase price per share
    
      if (!symbol || !quantity || !price) {
        return res.status(400).json({ message: "Missing symbol, quantity, or price" });
      }
    
      try {
        const user = await collection.findOne({ userID: userID });
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }
    
        // Calculate the new stock data
        const totalCostNew = quantity * price;
        const stockExists = user.portfolio.find(stock => stock.symbol === symbol);
    
        if (stockExists) {
          // Update the existing stock in the portfolio
          const updatedPortfolio = user.portfolio.map(stock => {
            if (stock.symbol === symbol) {
              const updatedQuantity = stock.quantity + quantity;
              const updatedTotalCost = stock.totalCost + totalCostNew;
              return {
                ...stock,
                quantity: updatedQuantity,
                totalCost: updatedTotalCost,
                averageCost: updatedTotalCost / updatedQuantity,
              };
            }
            return stock;
          });
    
          await collection.updateOne(
            { userID: userID },
            { $set: { portfolio: updatedPortfolio, balance: user.balance - totalCostNew } }
          );
        } else {
          // Add the new stock to the portfolio
          const newStock = {
            symbol,
            quantity,
            totalCost: totalCostNew,
            averageCost: price, // since it's a new stock purchase
          };
    
          await collection.updateOne(
            { userID: userID },
            { 
              $push: { portfolio: newStock },
              $set: { balance: user.balance - totalCostNew },
            }
          );
        }
    
        res.json({ message: "Stock purchase updated successfully" });
      } catch (error) {
        console.error('Error updating stock purchase:', error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
      }
    });

    app.post('/api/portfolio/sell', async (req, res) => {
      const { symbol, quantity, price } = req.body; // price is the selling price per share
    
      if (!symbol || !quantity || !price) {
        return res.status(400).json({ message: "Missing symbol, quantity, or price" });
      }
    
      try {
        const user = await collection.findOne({ userID: userID });
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }
    
        const stockExists = user.portfolio.find(stock => stock.symbol === symbol);
    
        if (stockExists) {
          // Proceed only if there are enough shares to sell
          if (stockExists.quantity >= quantity) {
            const totalCostNew = quantity * price;
            
            // Update or remove the stock in the portfolio based on the new quantity
            let updatedPortfolio;
            if (stockExists.quantity - quantity === 0) {
              // Remove the stock from the portfolio if the quantity after selling is 0
              updatedPortfolio = user.portfolio.filter(stock => stock.symbol !== symbol);
            } else {
              // Update the existing stock in the portfolio
              updatedPortfolio = user.portfolio.map(stock => {
                if (stock.symbol === symbol) {
                  const updatedQuantity = stock.quantity - quantity;
                  const updatedTotalCost = stock.totalCost - (stock.averageCost * quantity);
                  return {
                    ...stock,
                    quantity: updatedQuantity,
                    totalCost: updatedTotalCost,
                    averageCost: updatedTotalCost / updatedQuantity,
                  };
                }
                return stock;
              });
            }
    
            await collection.updateOne(
              { userID: userID },
              { 
                $set: { portfolio: updatedPortfolio, balance: user.balance + totalCostNew }
              }
            );
    
            res.json({ message: "Stock sale updated successfully" });
          } else {
            res.status(400).json({ message: "Not enough shares to sell" });
          }
        } else {
          res.status(404).json({ message: "Stock not found in portfolio" });
        }
      } catch (error) {
        console.error('Error updating stock sale:', error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
      }
    });
    
    

    app.get('/api/watchlist/check/:ticker', async (req, res) => {
      const ticker = req.params.ticker;
    
      try {
        // Find the user and check if the ticker is in their watchlist
        const user = await collection.findOne({ userID: userID, 'watchlist.symbol': ticker });
    
        // If the user is found and the ticker is in their watchlist, respond true
        if (user) {
          res.send(true);
        } else {
          // Respond false if the ticker is not found in the user's watchlist
          res.send(false);
        }
      } catch (error) {
        console.error('Failed to check watchlist:', error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
      }
    });
    
    app.get('/api/portfolio/check/:ticker', async (req, res) => {
      const ticker = req.params.ticker; // Assuming there's only one user for simplicity
    
      try {
        // Find the user and check if the ticker is in their watchlist
        const user = await collection.findOne({ userID: userID, 'portfolio.symbol': ticker });
    
        // If the user is found and the ticker is in their watchlist, respond true
        if (user) {
          res.send(true);
        } else {
          // Respond false if the ticker is not found in the user's watchlist
          res.send(false);
        }
      } catch (error) {
        console.error('Failed to check portfolio:', error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
      }
    });

    app.get('/api/portfolio/quantity/:symbol', async (req, res) => {
      const symbol = req.params.symbol;
    
      try {
        // Find the user and then extract the quantity of the specified stock from their portfolio
        const user = await collection.findOne({ userID: userID });
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }
    
        // Attempt to find the stock in the user's portfolio
        const stock = user.portfolio.find(stock => stock.symbol === symbol);
        
        if (stock) {
          res.json(stock.quantity);
        } else {
          // If the stock is not found in the portfolio, return quantity as 0
          res.json(0);
        }
      } catch (error) {
        console.error('Error retrieving stock quantity:', error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
      }
    });

    app.get('/api/portfolio/:symbol', async (req, res) => {
      const symbol = req.params.symbol;
    
      try {
        // Find the user and then extract the quantity of the specified stock from their portfolio
        const user = await collection.findOne({ userID: userID });
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }
    
        // Attempt to find the stock in the user's portfolio
        const stock = user.portfolio.find(stock => stock.symbol === symbol);
        
        if (stock) {
          res.json(stock);
        } else {
          // If the stock is not found in the portfolio, return quantity as 0
          res.json({"quantity": 0});
        }
      } catch (error) {
        console.error('Error retrieving stock quantity:', error);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
      }
    });
    

    return client;

  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;  // Throw error to prevent the server from starting
  }
}

async function startServer() {
  try {
    const mongoClient = await setupMongoDB();

    // All other GET requests not handled before will return the Angular app
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'public/index.html'));
    });

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    process.on('SIGINT', async () => {
      await mongoClient.close();
      console.log('MongoDB connection closed due to app termination');
      process.exit(0);
    });
  } catch (error) {
    console.log('Failed to start the server:', error);
  }
}

startServer();

