// const process = require("node:process");
import app from './src/app.js'
const port = process.env.PORT || 9091;
import { main } from './src/index.js'
app.listen(port, () => {
  main()
  console.log(`Server is running on port ${port}`);
});
