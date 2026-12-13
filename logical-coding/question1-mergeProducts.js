function mergeProducts(products) {
  const byId=new Map();
  for(const product of products){const existing=byId.get(product.id);byId.set(product.id,existing?{...existing,quantity:existing.quantity+product.quantity}:{...product});}
  const merged=[...byId.values()];return {products:merged,totalAmount:merged.reduce((sum,item)=>sum+item.price*item.quantity,0)};
}
module.exports=mergeProducts;
if(require.main===module){const sample=[{id:1,name:'Mobile',price:15000,quantity:2},{id:2,name:'Laptop',price:45000,quantity:1},{id:1,name:'Mobile',price:15000,quantity:3},{id:3,name:'Watch',price:2000,quantity:2}];console.log(mergeProducts(sample));}
