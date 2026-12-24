module.exports = (cut) => { cut('onLogin={async ({ password }) => {', 'onLogin={async ({ password }: { password: string }) => {'); };
