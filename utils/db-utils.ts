import { faker } from '@faker-js/faker'

function makeid(length:number) {
    var result           = '';
    var characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var charactersLength = characters.length;
    for ( var i = 0; i < length; i++ ) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

function getRandomInt(min:number, max:number) {
  min = Math.ceil(min); // Ensures min is an integer
  max = Math.floor(max); // Ensures max is an integer
  return BigInt( Math.floor(Math.random() * (max - min + 1)) + min);
}


export function createTransaction() {
	const signature = makeid(88)
	const slot = getRandomInt(1000,9999)
	const blockTime = faker.date.anytime().getTime()

	return {
		signature,
		slot,
		blockTime
	}
}