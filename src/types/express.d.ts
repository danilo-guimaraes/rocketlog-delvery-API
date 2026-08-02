declare namespace Express {
  export interface Request {
    user?:  {
      id: string;
      role: string;
    }
  }

}
//aqui estou adicionando uma propriedade user ao objeto Request do Express, que é opcional e contém um id e um role, ambos do tipo string. Isso é útil para armazenar informações do usuário autenticado durante o processamento de requisições em uma aplicação web.
